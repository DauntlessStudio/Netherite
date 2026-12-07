import * as path from "@std/path";

/**
 * Which command writes a template. `init` templates are written by `netherite init`, the others by the command of
 * the same name.
 */
export type TemplateGroup = "init" | "ci" | "tests";

interface Template {
    type: "text"|"buffer";
    contents: () => string|Promise<string>;
    conditions?: (() => boolean)[];
    out: (string|(() => string))[];
    /** Defaults to `init`. */
    group?: TemplateGroup;
}

export interface TemplateWriteOptions {
    /** Replace files that already exist. Defaults to true. */
    overwrite?: boolean;
    /** Only write templates whose output path is accepted. */
    filter?: (out: string) => boolean;
}

export interface TemplateWriteResult {
    written: string[];
    /** Files that already existed and were kept because `overwrite` was false. */
    skipped: string[];
}

export class TemplateFile {
    private static templates: TemplateFile[] = [];

    public static async write(group: TemplateGroup = "init", options: TemplateWriteOptions = {}): Promise<TemplateWriteResult> {
        const result: TemplateWriteResult = { written: [], skipped: [] };
        const templates = this.templates.filter((template) => (template.template.group ?? "init") === group);
        await Promise.all(templates.map(template => template.write(options, result)));
        result.written.sort();
        result.skipped.sort();
        return result;
    }

    constructor(private readonly template: Template) {
        TemplateFile.templates.push(this);
    }

    private async write(options: TemplateWriteOptions, result: TemplateWriteResult): Promise<void> {
        if (this.template.conditions && !this.template.conditions.every(condition => condition())) return;

        const outs = this.template.out
            .map(file => typeof file === "function" ? file() : file)
            .filter(out => options.filter?.(out) ?? true)
            .filter(out => {
                if (options.overwrite !== false || !exists(path.join(Deno.cwd(), out))) return true;
                result.skipped.push(out);
                return false;
            });

        if (!outs.length) return;

        const contents = await this.template.contents();
        const bytes = this.template.type === "text"
            ? new TextEncoder().encode(contents)
            : Uint8Array.from(atob(contents), c => c.charCodeAt(0));

        for (const out of outs) {
            Deno.mkdirSync(path.join(Deno.cwd(), path.dirname(out)), {recursive: true});
            Deno.writeFileSync(path.join(Deno.cwd(), out), bytes);
            result.written.push(out);
        }
    }
}

function exists(file: string): boolean {
    try {
        Deno.statSync(file);
        return true;
    } catch (_error) {
        return false;
    }
}
