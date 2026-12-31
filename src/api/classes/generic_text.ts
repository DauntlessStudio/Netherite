import type { WriteableResponse, ModuleResponse, ModuleWriteable } from "../../core/core.ts";
import { ModuleWriter } from "../../core/classes/build/worker.ts";
import { checkGenericPath, type GenericPath } from "./generic_path.ts";

/**
 * Any text file in the behavior or resource pack, such as an `.mcfunction`.
 *
 * Files the build merges or generates, such as `RP/texts/en_US.lang`, are rejected: use the class for that file.
 * Keywords such as `$NAMESPACE` are replaced in the path, and in the contents of the same file types as for files in
 * `src/` (`.mcfunction`, `.json`, `.lang`, `.material`, `.txt`, `.md`, `.js`).
 *
 * @example
 * ```ts
 * new netherite.MinecraftGenericText("BP/functions/$NAMESPACE/setup.mcfunction", [
 *     "gamerule doDaylightCycle false",
 *     "tag @a add $NAMESPACE_ready",
 * ].join("\n"));
 * ```
 */
export class MinecraftGenericText {
    private readonly path: string;

    /** The file's contents. */
    public Text: string;

    /** The path the file is written to. */
    public get Identifier(): string {
        return this.path;
    }

    /**
     * @param path Where to write the file, starting with `BP/` or `RP/`.
     * @param text The file's contents.
     */
    constructor(path: GenericPath, text: string) {
        this.path = checkGenericPath(path);
        this.Text = text;
        ModuleWriter.register(this as unknown as ModuleWriteable); // Type conversion to exposed protected generate to worker.
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        if (typeof this.Text !== "string") throw new Error(`The contents of ${this.path} must be a string`);

        return {
            endpoint: this.path,
            response: {
                name: this.path,
                data: Array.from(new TextEncoder().encode(this.Text)),
            },
        };
    }
}
