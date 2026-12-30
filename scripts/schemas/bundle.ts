import * as path from "@std/path";
import { parse as parseJsonc } from "@std/jsonc";

// deno-lint-ignore no-explicit-any
export type Schema = any;

/** Annotation keywords that only matter to editors and would add noise or stray types to generated TypeScript. */
const STRIPPED_KEYWORDS = [
    "$schema", "$id", "$comment", "examples", "defaultSnippets", "default", "doNotSuggest",
    "markdownDescription", "deprecationMessage", "errorMessage", "propertyNames", "enumSortTexts",
];

/** Keywords that constrain a value without changing its TypeScript type. */
const VALIDATION_ONLY_KEYWORDS = new Set([
    "pattern", "format", "minLength", "maxLength", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum",
    "multipleOf", "title", "description", "const", "enum",
]);

const PRIMITIVE_TYPES = new Set(["string", "number", "integer", "boolean"]);

/**
 * A fix to a source schema file, applied when the file is loaded: `merge` is deep-merged into the node at `pointer`
 * (objects are merged, anything else is replaced). Used for properties the community schema is missing until the
 * fix lands upstream.
 */
export interface SchemaPatch {
    /** The schema file, relative to the source root, such as `behavior/entities/format/events.json`. */
    file: string;
    /** A JSON pointer into that file, such as `/definitions/event_base/properties/queue_command`. */
    pointer: string;
    merge: Schema;
}

/**
 * Turns a schema spread over many files with relative `$ref`s into one self-contained schema for
 * json-schema-to-typescript. Each referenced file or definition is placed in `definitions` exactly once, so a
 * shared schema such as `molang/number.json` produces one TypeScript type instead of one per use.
 *
 * It also rewrites constructs that the type generator renders badly:
 * - `if`/`then`/`else` (often used to branch on `format_version`) becomes an `anyOf` of the branches.
 * - A `oneOf`/`anyOf` whose branches only add validation (`pattern`, `const`, ...) to a primitive type is dropped.
 * - Titles on inline primitive schemas are removed, so they don't each become a named type alias.
 */
export class SchemaBundler {
    private readonly files = new Map<string, Schema>();
    private readonly keys = new Map<string, string>();
    private readonly usedNames = new Set<string>();
    private readonly definitions: Record<string, Schema> = {};

    constructor(
        private readonly sourceRoot: string,
        private readonly overrides: Record<string, string>,
        private readonly patches: SchemaPatch[] = [],
    ) {}

    public bundle(schemaPath: string, rootName: string): Schema {
        const file = path.resolve(this.sourceRoot, schemaPath);
        const root = this.transform(structuredClone(this.load(file)), file, true);

        root.title = rootName;
        root.definitions = this.definitions;
        return root;
    }

    private load(file: string): Schema {
        let schema = this.files.get(file);
        if (!schema) {
            try {
                // Some source files are JSONC (comments, trailing commas).
                schema = parseJsonc(Deno.readTextFileSync(file));
            } catch (error) {
                throw new Error(`Failed to parse ${this.relative(file)}: ${error}`);
            }
            for (const patch of this.patches.filter((patch) => patch.file === this.relative(file))) {
                const id = `patch ${patch.file}#${patch.pointer}`;
                const node = resolvePointer(schema, patch.pointer, id);
                if (!isPlainObject(node)) throw new Error(`Could not apply ${id}: the target is not an object`);
                mergeInto(node, patch.merge);
            }
            this.files.set(file, schema);
        }
        return schema;
    }

    private relative(file: string): string {
        return path.relative(this.sourceRoot, file).replaceAll("\\", "/");
    }

    /** Returns the `definitions` key for `file#pointer`, adding the definition on first use. */
    private definitionKey(file: string, pointer: string): string {
        const id = `${file}#${pointer}`;
        const existing = this.keys.get(id);
        if (existing) return existing;

        const raw = resolvePointer(this.load(file), pointer, id);
        const key = this.uniqueName(raw?.title, file, pointer);
        this.keys.set(id, key);

        const override = pointer === "" ? this.overrides[this.relative(file)] : undefined;
        if (override !== undefined) {
            this.definitions[key] = { tsType: override, ...(raw?.description ? { description: raw.description } : {}) };
        } else {
            // Placeholder first, so self-references resolve to the same key while transforming.
            this.definitions[key] = {};
            this.definitions[key] = this.transform(structuredClone(raw), file, true);
        }

        this.definitions[key].title = key;
        return key;
    }

    private uniqueName(title: string | undefined, file: string, pointer: string): string {
        const fromPointer = pointer.split("/").filter(Boolean).at(-1);
        const fromFile = path.basename(file, ".json");
        const base = toPascalCase(title ?? fromPointer ?? fromFile) || "Schema";

        if (!this.usedNames.has(base)) {
            this.usedNames.add(base);
            return base;
        }

        // Prefer a readable qualifier (the parent directory) over a numeric suffix.
        const qualified = toPascalCase(path.basename(path.dirname(file))) + base;
        if (!this.usedNames.has(qualified)) {
            this.usedNames.add(qualified);
            return qualified;
        }

        let index = 2;
        while (this.usedNames.has(`${base}${index}`)) index++;
        this.usedNames.add(`${base}${index}`);
        return `${base}${index}`;
    }

    private transform(node: Schema, file: string, isDefinitionRoot = false): Schema {
        if (Array.isArray(node)) return node.map((item) => this.transform(item, file));
        if (!node || typeof node !== "object") return node;

        if (typeof node.$ref === "string") {
            return { $ref: this.rewriteRef(node.$ref, file) };
        }

        for (const keyword of STRIPPED_KEYWORDS) delete node[keyword];

        // Definitions are pulled in lazily through $ref, so unreferenced ones are dropped.
        delete node.definitions;

        branchesToAnyOf(node);

        for (const [key, value] of Object.entries(node)) {
            if (key === "enum" || key === "const" || key === "required") continue;
            if (key === "properties" || key === "patternProperties") {
                for (const [prop, sub] of Object.entries(value as Record<string, Schema>)) {
                    (value as Record<string, Schema>)[prop] = this.transform(sub, file);
                }
                continue;
            }
            node[key] = this.transform(value, file);
        }

        collapseValidationBranches(node);
        widenMixedIndexSignature(node);
        allowEmptyLists(node);
        dropAnnotationOnlyItems(node);

        if (!isDefinitionRoot && node.title && !isObjectSchema(node)) {
            delete node.title;
        }

        return node;
    }

    private rewriteRef(ref: string, file: string): string {
        const [refPath, fragment = ""] = ref.split("#");
        const target = refPath ? path.resolve(path.dirname(file), refPath) : file;
        return `#/definitions/${this.definitionKey(target, fragment)}`;
    }
}

/**
 * `minItems: 1` makes the generator emit a non-empty tuple (`[T, ...T[]]`), which rejects any array held in a `T[]`
 * variable and an empty starting list such as `render_controllers: []`. Lists are typed as `T[]` instead. Larger
 * minimums are kept, because they describe vectors such as `[x, y, z]`.
 */
function allowEmptyLists(node: Schema): void {
    if (node.minItems === 1 && !Array.isArray(node.items)) delete node.minItems;
}

/**
 * An array whose `items` only has a description, next to `oneOf`/`anyOf` branches that give `items` their types,
 * would be emitted as `{ [k: string]: unknown }[] & (A[] | B[])`, which no value satisfies. The branches already
 * describe the items, so the annotation-only `items` is dropped.
 */
function dropAnnotationOnlyItems(node: Schema): void {
    const items = node.items;
    if (!items || typeof items !== "object" || Array.isArray(items)) return;
    if (!Array.isArray(node.oneOf) && !Array.isArray(node.anyOf)) return;
    if (Object.keys(items).every((key) => VALIDATION_ONLY_KEYWORDS.has(key))) delete node.items;
}

function isPlainObject(value: unknown): value is Record<string, Schema> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Deep-merges `source` into `target`: nested objects are merged, anything else is replaced. */
function mergeInto(target: Record<string, Schema>, source: Record<string, Schema>): void {
    for (const [key, value] of Object.entries(source)) {
        if (isPlainObject(value) && isPlainObject(target[key])) {
            mergeInto(target[key], value);
        } else {
            target[key] = structuredClone(value);
        }
    }
}

function resolvePointer(schema: Schema, pointer: string, id: string): Schema {
    let node = schema;
    for (const segment of pointer.split("/").filter(Boolean)) {
        node = node?.[decodeURIComponent(segment).replaceAll("~1", "/").replaceAll("~0", "~")];
    }
    if (node === undefined) throw new Error(`Could not resolve $ref ${id}`);
    return node;
}

/** Rewrites `if`/`then`/`else` (directly or inside `allOf`) into an `anyOf` of the possible branches. */
function branchesToAnyOf(node: Schema): void {
    const branches: Schema[] = [];

    const takeBranches = (schema: Schema) => {
        if (schema.then) branches.push(schema.then);
        if (schema.else) branches.push(schema.else);
    };

    if (node.if) {
        takeBranches(node);
        delete node.if;
        delete node.then;
        delete node.else;
    }

    if (Array.isArray(node.allOf)) {
        const conditional = node.allOf.filter((item: Schema) => item && typeof item === "object" && "if" in item);
        conditional.forEach(takeBranches);
        node.allOf = node.allOf.filter((item: Schema) => !conditional.includes(item));
        if (node.allOf.length === 0) delete node.allOf;
    }

    // Branches that only restate a property constraint add nothing to the type.
    const meaningful = branches.filter((branch) => branch.$ref || branch.properties || branch.type || branch.anyOf || branch.oneOf);
    if (meaningful.length) {
        node.anyOf = [...(node.anyOf ?? []), ...meaningful];
    }
}

/** Drops `oneOf`/`anyOf` on a primitive type when every branch only adds validation keywords. */
function collapseValidationBranches(node: Schema): void {
    if (!PRIMITIVE_TYPES.has(node.type)) return;

    for (const keyword of ["oneOf", "anyOf"]) {
        const branches = node[keyword];
        if (!Array.isArray(branches)) continue;

        const validationOnly = branches.every((branch: Schema) =>
            branch && typeof branch === "object" && Object.keys(branch).every((key) => VALIDATION_ONLY_KEYWORDS.has(key))
        );
        if (!validationOnly) continue;

        const allLiterals = branches.every((branch: Schema) => "const" in branch || "enum" in branch);
        if (allLiterals) {
            node.enum = branches.flatMap((branch: Schema) => "const" in branch ? [branch.const] : branch.enum);
        }
        delete node[keyword];
    }
}

/**
 * An object with named `properties` and also `patternProperties` (or a schema for `additionalProperties`) becomes a
 * TypeScript index signature that the named properties must satisfy, which fails to compile (TS2411). Make the index
 * signature the union of the pattern types and the named property types (plus `undefined` for optional properties),
 * so it compiles and dynamic keys keep their types.
 */
function widenMixedIndexSignature(node: Schema): void {
    if (!node.properties) return;

    const typedAdditional = typeof node.additionalProperties === "object" && node.additionalProperties !== null;
    if (!node.patternProperties && !typedAdditional) return;

    const indexTypes: Schema[] = [
        ...Object.values(node.patternProperties ?? {}),
        ...(typedAdditional ? [node.additionalProperties] : []),
        ...Object.values(node.properties),
        { tsType: "undefined" },
    ];

    delete node.patternProperties;
    node.additionalProperties = { anyOf: indexTypes };
}

function isObjectSchema(node: Schema): boolean {
    return node.type === "object" || "properties" in node || "patternProperties" in node ||
        (typeof node.additionalProperties === "object" && node.additionalProperties !== null);
}

export function toPascalCase(text: string): string {
    return text
        .replace(/^minecraft[:.]/i, "")
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join("")
        .replace(/^(\d)/, "_$1");
}
