import { Config, Logger } from "../../core/core.ts";

/**
 * Hosts the installed CLI may reach: the module daemon (localhost), version checks (jsr.io, raw.githubusercontent.com),
 * the npm registry (`@minecraft/*` versions for validation and GameTests) and Bedrock Dedicated Server downloads.
 * Keep in step with the `install` task in deno.json.
 */
export const NET_HOSTS = [
    "localhost",
    "jsr.io",
    "raw.githubusercontent.com",
    "registry.npmjs.org",
    "net-secondary.web.minecraft-services.net",
    "www.minecraft.net",
];

export async function installNetherite(version: string = "latest", force?: boolean): Promise<void> {
    let target: string;
    if (version.match(/\d\.\d\.\d?.+/)) {
        target = version;
    } else if (!version || ["stable", "latest"].includes(version)) {
        target = await Config.LatestNetheriteVersion;
    } else {
        Logger.error(`[FATAL] Could not parse version: ${version}`);
        Deno.exit(1);
    }

    new Deno.Command("deno", {
        args: [
            "install",
            "-f",
            "-g",
            ...(force ? ["--minimum-dependency-age=0"] : []),
            "--name", "netherite",
            "--allow-import",
            "--allow-read",
            "--allow-write",
            "--allow-run",
            "--allow-env",
            `--allow-net=${NET_HOSTS.join(",")}`,
            `jsr:@coldiron/netherite@${target}/cli`,
        ],
        stdout: "inherit",
        stderr: "inherit",
    }).outputSync();
}
