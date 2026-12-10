import type { WriteableResponse, ModuleWriteable, ModuleResponse } from "../../core/core.ts";
import { ModuleWriter } from "../../core/classes/build/worker.ts";
import { deepMerge } from "../../core/utils/object.ts";

/**
 * The base class for working with writeable files using Netherite's `*.mod.ts` pattern. Should not be used directly.
 */
export abstract class MinecraftWriteable<Loose extends object, Strict extends Loose> {
    protected minecraftObj: Loose;
    protected warnings?: string[];

    public abstract get Identifier() : string;
    
    public get Shortname() : string {
        return this.Identifier.split(":").at(-1) ?? this.Identifier;
    }
    
    constructor(obj: Loose) {
        this.minecraftObj = obj;
        ModuleWriter.register(this as unknown as ModuleWriteable); // Type conversion to exposed protected generate to worker.
    }

    public modify(target: Loose): this {
        this.minecraftObj = deepMerge(this.minecraftObj, target);
        return this;
    }

    protected addWarning(warning: string): void {
        this.warnings ||= [];
        this.warnings.push(warning);
    }

    protected encode(): number[] {
        let content = JSON.stringify(this.validate(), null, "\t");
        content = content.replace(/IDENTIFIER/g, this.Identifier);
        content = content.replace(/SHORTNAME/g, this.Shortname);
        content = content.replace(/"__FLOAT__(-?\d+\.0)"/g, "$1");

        return Array.from(new TextEncoder().encode(content));
    }

    /**
     * Generates a Strict valid writeable from the loose {@link minecraftObj}.
     */
    protected abstract validate(): Strict

    /**
     * Generates a WorkerResponse, can also add Language or other such entries.
     */
    protected abstract generate(): WriteableResponse<ModuleResponse>|Promise<WriteableResponse<ModuleResponse>>;
}