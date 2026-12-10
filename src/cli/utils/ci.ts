import { Logger } from "../../core/utils/index.ts";
import { TemplateFile, type TemplateWriteResult } from "../../templates/index.ts";
import { type CiJob, ciSelection } from "../../templates/ci/workflows.ts";

/**
 * Writes the GitHub Actions files for the chosen jobs into the current project. `Config` must hold its options.
 * @param force Overwrite files that exist.
 */
export async function writeWorkflows(jobs: CiJob[], force: boolean = false): Promise<TemplateWriteResult> {
    ciSelection.clear();
    jobs.forEach((job) => ciSelection.add(job));

    const result = await TemplateFile.write("ci", { overwrite: force });
    result.written.forEach((file) => Logger.log(`[${Logger.Colors.green("write")}] ${file}`));
    result.skipped.forEach((file) => Logger.log(`[${Logger.Colors.yellow("skip")}] ${file} exists, use --force to replace it`));

    return result;
}
