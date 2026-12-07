/**
 * Output helpers for GitHub Actions. Outside Actions they do nothing, so commands can call them unconditionally.
 * @see https://docs.github.com/actions/reference/workflow-commands-for-github-actions
 */
export type AnnotationLevel = "error" | "warning" | "notice";

export interface AnnotationProperties {
    file?: string;
    line?: number;
    col?: number;
    title?: string;
}

export function isGitHubActions(): boolean {
    return Deno.env.get("GITHUB_ACTIONS") === "true";
}

/** Escapes an annotation message. */
export function escapeAnnotationData(value: string): string {
    return value.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
}

/** Escapes an annotation property value, which also may not contain `:` or `,`. */
export function escapeAnnotationProperty(value: string): string {
    return escapeAnnotationData(value).replace(/:/g, "%3A").replace(/,/g, "%2C");
}

/**
 * Formats a workflow command that shows `message` on the run's summary, and on the file's diff when `file` is given.
 */
export function formatAnnotation(level: AnnotationLevel, message: string, properties: AnnotationProperties = {}): string {
    const props = Object.entries(properties)
        .filter(([, value]) => value !== undefined && value !== "")
        .map(([key, value]) => `${key}=${escapeAnnotationProperty(String(value))}`)
        .join(",");

    return `::${level}${props ? " " + props : ""}::${escapeAnnotationData(message)}`;
}

/** Prints an annotation when running in GitHub Actions. */
export function annotate(level: AnnotationLevel, message: string, properties: AnnotationProperties = {}): void {
    if (!isGitHubActions()) return;
    console.log(formatAnnotation(level, message, properties));
}

/** Appends markdown to the job summary when running in GitHub Actions. */
export function appendStepSummary(markdown: string): void {
    const file = Deno.env.get("GITHUB_STEP_SUMMARY");
    if (!file) return;
    Deno.writeTextFileSync(file, markdown.endsWith("\n") ? markdown : markdown + "\n", { append: true });
}

/** Escapes text for a markdown table cell. */
export function markdownCell(value: string): string {
    return value.replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
}
