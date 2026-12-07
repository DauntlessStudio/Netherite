import { Config } from "../../core/classes/index.ts";
import { CONFIG_FILE, EULA_ENV, EULA_URL, PRIVACY_URL, saveEulaAcceptance } from "../../core/classes/ci/gametest/eula.ts";
import { Logger } from "../../core/utils/index.ts";

/** How to agree when Netherite can't ask. */
export const EULA_HINT =
    `To agree, set tests.accept_eula: true in ${CONFIG_FILE} (netherite setup-tests asks in a terminal), ` +
    `pass --accept-eula, or set ${EULA_ENV}=true.`;

/**
 * Asks the user to agree to the Minecraft EULA. Only asks in a terminal, never with piped or closed stdin.
 * Defaults to no: the user has to type yes.
 */
export function askEula(): boolean {
    if (!Deno.stdin.isTerminal()) return false;

    Logger.log("");
    Logger.log("GameTests download and run Minecraft Bedrock Dedicated Server, which requires agreeing to the");
    Logger.log(`Minecraft EULA (${EULA_URL}) and the Microsoft Privacy Statement (${PRIVACY_URL}).`);
    Logger.log(`Agreeing sets tests.accept_eula in ${CONFIG_FILE}, which covers every test run of this project, including CI.`);
    const answer = prompt("Do you agree to the Minecraft EULA? [y/N]:");
    return answer !== null && /^(y|yes)$/i.test(answer.trim());
}

export interface AcceptEulaOptions {
    /** The user passed --accept-eula. */
    flag?: boolean;
    /** Ask when there is no answer yet. */
    ask: boolean;
}

/**
 * Records the user's agreement to the Minecraft EULA in netherite.config.ts, when they passed --accept-eula or say
 * yes when asked. Expects `Config` options to be set.
 * @returns Whether the project has agreed afterwards.
 */
export function acceptEulaForProject(options: AcceptEulaOptions): boolean {
    if (Config.Options.tests?.accept_eula === true) return true;
    if (options.flag !== true && !(options.ask && askEula())) return false;

    if (!saveEulaAcceptance()) {
        Logger.warn(`Could not update ${CONFIG_FILE}. Add accept_eula: true under tests in netherite.config({...}).`);
        return false;
    }

    Logger.log(`[${Logger.Colors.green("update")}] ${CONFIG_FILE}: tests.accept_eula`);
    return true;
}
