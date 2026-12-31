import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import { checkGenericPath, type GenericPath } from "./generic_path.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * Any JSON file in the behavior or resource pack, for formats without a class of their own. The contents are not
 * checked, so use the format's class if there is one. Pass a type to have the contents type-checked.
 *
 * Files the build merges or generates, such as `RP/sounds.json`, are rejected: use the class for that file.
 * `$NAMESPACE`, `$PATH` and `"__FLOAT__1.0"` work as in other classes. `IDENTIFIER` and `SHORTNAME` are not replaced.
 *
 * @example
 * ```ts
 * new netherite.MinecraftGenericJSON("BP/cameras/presets/orbit.json", {
 *     format_version: "1.21.90",
 *     "minecraft:camera_preset": { identifier: "$NAMESPACE:orbit", inherit_from: "minecraft:free" },
 * });
 * ```
 */
export class MinecraftGenericJSON<T extends object = object> extends MinecraftWriteable<Partial<T>, T> {
    private readonly path: string;

    public get JSON(): Partial<T> {
        return this.minecraftObj;
    }

    /** The path the file is written to. */
    public override get Identifier(): string {
        return this.path;
    }

    /**
     * @param path Where to write the file, starting with `BP/` or `RP/`.
     * @param obj The file's contents: an object or a list.
     */
    // NoInfer: without a type argument the contents stay untyped, so `modify()` can add properties.
    constructor(path: GenericPath, obj: NoInfer<T>) {
        const checked = checkGenericPath(path);
        super(obj);
        this.path = checked;
    }

    /** Deep-merges into the contents. If they are a list, adds to it. */
    public override modify(target: Partial<T>): this {
        if (Array.isArray(this.minecraftObj) !== Array.isArray(target)) {
            throw new Error(`Cannot modify ${this.path}: a list and an object can't be merged`);
        }
        if (!Array.isArray(this.minecraftObj)) return super.modify(target);

        this.minecraftObj = [...this.minecraftObj, ...target as unknown as unknown[]] as unknown as Partial<T>;
        return this;
    }

    protected override validate(): T {
        if (this.minecraftObj === null || typeof this.minecraftObj !== "object") {
            throw new Error(`The contents of ${this.path} must be an object or a list`);
        }

        return this.minecraftObj as T;
    }

    protected override encode(): number[] {
        // Unlike the base class, leaves IDENTIFIER and SHORTNAME alone: the file has neither.
        const content = JSON.stringify(this.validate(), null, "\t").replace(/"__FLOAT__(-?\d+\.0)"/g, "$1");
        return Array.from(new TextEncoder().encode(content));
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        return {
            endpoint: this.path,
            response: {
                name: this.path,
                data: this.encode(),
            },
        };
    }
}
