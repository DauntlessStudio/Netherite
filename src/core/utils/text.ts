import type { ProjectOptions } from "../classes/index.ts";

export function formatText(text: string, replacers: RegExp[]): string {
    text = text.toLowerCase().trim();

    for (const replacer of replacers) {
        text = text.replace(replacer, " ");
    }

    const vals = text.split(" ").map(capitalize);

    return vals.join(" ");
}

export function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Build state that is not part of the project's config but is still exposed as a keyword.
 */
export interface KeywordContext {
    /** Replaces `$BETA`. Set by `--beta` on `build`/`export`, and always true for `netherite test`. */
    beta?: boolean;
}

export function keywordReplacer(content: string, options: ProjectOptions, context: KeywordContext = {}): string {
    const path = options.namespace.replace(/_/, "/");

    const modifiedContent = content
    .replace(/\$BETA/g, String(context.beta ?? false))
    .replace(/\$DEVELOPMENT/g, String(options.environment === "development"))
    .replace(/\$FORMATVERSION/g, options.format_version)
    .replace(/\$ENVIRONMENT/g, options.environment)
    .replace(/\$NAMESPACE/g, options.namespace)
    .replace(/\$VERSION/g, options.version)
    .replace(/\$AUTHOR/g, options.author)
    .replace(/\$NAME/g, options.name)
    .replace(/\$PATH/g, path)

    return modifiedContent;
}