// deno-lint-ignore-file no-explicit-any no-explicit-any
export interface WriteableResponse<T> {
    endpoint: string;
    response: T;
}

/**
 * Manages the long-running daemon for importing `*.mod.ts` files.
 */
export class ModuleManager {
    private static daemon?: Deno.ChildProcess;
    private static port: number = 0;
    /** Set when the current daemon exits on its own, e.g. because it could not bind its port. */
    private static daemonExit?: Deno.CommandStatus;

    /**
     * Spawns the daemon process with the ability to read and write output via stdin and stdout.
     */
    private static startup(): void {
        if (this.daemon) return;

        // Reserve a free port, then release it for the daemon. Deno.listen + close() frees the port synchronously;
        // a Deno.serve(...).shutdown() probe frees it asynchronously, and on Linux the daemon then failed to bind
        // it with AddrInUse.
        const probe = Deno.listen({hostname: "localhost", port: 0});
        this.port = (probe.addr as Deno.NetAddr).port;
        probe.close();

        const task = new Deno.Command("deno", {
            args: [
                "run",
                "--config",
                "deno.json",
                "--allow-read",
                "--allow-env",
                `--allow-net=localhost:${this.port}`,
                this.getEncodedScript(),
            ],
            stdin: "piped",
            stdout: "inherit",
            stderr: "inherit",
        }).spawn();

        this.daemon = task;
        this.daemonExit = undefined;
        task.status.then((status) => {
            // Ignore exits caused by shutdown(), which clears the daemon first.
            if (this.daemon === task) this.daemonExit = status;
        });
    }

    /**
     * Shuts down the daemon and cleans up.
     */
    public static shutdown(): void {
        this.daemon?.kill();
        this.daemon = undefined;
    }
    
    /**
     * Runs a modular file.
     * @param script The full path to the `*.mod.ts` or `netherite.config.ts` file.
     * @param options The project's options that are passed to the writeable objects.
     * @returns An array of objects created by any writeable objects in the `.ts` file.
     */
    public static async run<T>(script: string, options?: unknown): Promise<WriteableResponse<T>[]> {
        this.startup();

        if (!this.daemon) throw new Error(`Failed to spawn Daemon before processing "${script}"`);

        script = script.replaceAll("\\", "/");

        // The daemon needs a moment to start listening. Windows retries refused
        // connections for ~1s so this race is hidden there; Linux/macOS fail instantly.
        let response: Response | undefined;
        for (let attempt = 0; ; attempt++) {
            try {
                response = await fetch(`http://localhost:${this.port}`, {
                    method: "POST",
                    body: JSON.stringify({script, options}),
                });
                break;
            } catch (error) {
                if (this.daemonExit) {
                    const code = this.daemonExit.code;
                    this.daemon = undefined;
                    this.daemonExit = undefined;
                    throw new Error(`The module daemon exited (code ${code}) before it could process "${script}". See the error above.`);
                }
                if (attempt >= 100) throw error;
                await new Promise((resolve) => setTimeout(resolve, 100));
            }
        }

        switch (response.status) {
            case 200:
                return await response.json();        
            default:
                throw (await response.json()).message;
        }
    }

    /**
     * Gets the encoded worker writer to run in the Daemon.
     * @returns The base64 encoded worker.
     */
    private static getEncodedScript(): string {
        return "data:application/typescript;base64," + btoa(`
            self.writeables = [];
            ${ModuleWriter.toString().replaceAll("PORT", String(this.port))}
            ModuleWriter.start();
        `);
    }
}

export interface WriteableModule<T, U> {
    generate(options: T): WriteableResponse<U>|Promise<WriteableResponse<U>>;
}

/**
 * The class spawned by the Daemon.
 * The Daemon instance then executes the `ts` files that register their writeable objects to this worker.
 */
export class ModuleWriter {
    // Pins writeables array to globalthis object so it can be accessed by all modules
    private static writeables: WriteableModule<unknown, unknown>[] = (self as any).writeables ?? [];
    private static server?: Deno.HttpServer<Deno.NetAddr>;

    /**
     * Register a Writeable Module to the Writer.
     * @param writeable The object implementing {@link WriteableModule} that provides output to the Daemon.
     */
    public static register<T, U>(writeable: WriteableModule<T, U>): void {
        this.writeables.push(writeable);
    }

    /**
     * Runs in a new Worker for each script. A Worker has its own module map, so the script and everything it imports
     * are loaded from disk again: a changed dependency is picked up, and a shared file that constructs writeables at
     * module scope registers them for every script that imports it. Runs also share no state.
     * Must stay self-contained: it is stringified into the Worker's source.
     */
    private static readonly workerMain = (): void => {
        const scope = self as unknown as {
            onmessage: (event: MessageEvent<{ script: string, options: unknown }>) => void;
            postMessage: (message: unknown) => void;
        };

        scope.onmessage = async (event: MessageEvent<{ script: string, options: unknown }>) => {
            const { script, options } = event.data;

            try {
                // Expose the project context before importing, so writeables constructed at module scope can read it.
                // Deep-frozen so mod files cannot change it.
                const freeze = (value: unknown): unknown => {
                    if (value && typeof value === "object" && !Object.isFrozen(value)) {
                        Object.values(value).forEach(freeze);
                        Object.freeze(value);
                    }
                    return value;
                };
                (self as any).netherite = options === undefined ? undefined : freeze(options);

                // The API's ModuleWriter registers into this array when it is first evaluated, inside this Worker.
                const writeables: WriteableModule<unknown, unknown>[] = (self as any).writeables = [];

                await import(new URL("file://" + script).toString());

                const responses: WriteableResponse<unknown>[] = [];
                for (const writeable of writeables) {
                    responses.push(await writeable.generate(options));
                }

                scope.postMessage({ ok: true, responses });
            } catch (error) {
                scope.postMessage({ ok: false, message: String(error) });
            }
        };
    };

    private static run(data: { script: string, options: unknown }): Promise<WriteableResponse<unknown>[]> {
        const source = `(${this.workerMain.toString()})();`;
        const worker = new Worker("data:application/typescript;base64," + btoa(source), { type: "module" });

        return new Promise<WriteableResponse<unknown>[]>((resolve, reject) => {
            worker.onmessage = (event: MessageEvent<{ ok: boolean, responses?: WriteableResponse<unknown>[], message?: string }>) => {
                if (event.data.ok) resolve(event.data.responses ?? []);
                else reject(event.data.message);
            };
            worker.onerror = (event: ErrorEvent) => {
                event.preventDefault();
                reject(event.message);
            };
            worker.postMessage(data);
        }).finally(() => worker.terminate());
    }

    protected static start(): void {
        if (!this.server) {
            this.server = Deno.serve(
                {
                    port: Number("PORT"),
                    hostname: "localhost",
                    onListen: () => {}, // Suppress startup message
                },
                async (req: Request) => {
                    switch (req.method) {
                        case "POST": {
                            const data = await req.json();
                            if (!data.script) return new Response(JSON.stringify({ message: "Malformed request" }), { status: 400 });

                            try {
                                return new Response(JSON.stringify(await this.run(data)), { status: 200 });
                            } catch (error) {
                                return new Response(JSON.stringify({ message: String(error) }), { status: 500 });
                            }
                        }
                        default: {
                            return new Response(JSON.stringify({ message: "Method not allowed" }), { status: 405 });
                        }
                    }
                }
            );
        }
    }
}