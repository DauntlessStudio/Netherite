import { assertEquals } from "@std/assert";
import { parseArgs } from "@std/cli/parse-args";
import { Command, type CommandOptions, type CommandData } from "../../src/cli/command.ts";
import "../../src/cli/commands/index.ts";

type AnyCommand = Command<CommandData>;
// The registry, options and subcommands are private; the test reads them to check every real command.
// deno-lint-ignore no-explicit-any
const internals = (command: AnyCommand) => command as any as { options: CommandOptions<CommandData>; subcommands: AnyCommand[] };
// deno-lint-ignore no-explicit-any
const registry: AnyCommand[] = (Command as any).registry;

function allCommands(): { path: string; options: CommandOptions<CommandData> }[] {
    const result: { path: string; options: CommandOptions<CommandData> }[] = [];
    const visit = (command: AnyCommand, prefix: string) => {
        const { options, subcommands } = internals(command);
        const path = `${prefix}${options.name}`;
        result.push({ path, options });
        subcommands.forEach((sub) => visit(sub, `${path} `));
    };
    registry.forEach((command) => visit(command, ""));
    return result;
}

const asList = (value: unknown): string[] =>
    Array.isArray(value) ? value.map(String) : typeof value === "string" ? [value] : [];

Deno.test("every command registers", () => {
    assertEquals(allCommands().length > 5, true);
});

Deno.test("documented flag types match how each command parses them", () => {
    const problems: string[] = [];

    for (const { path, options } of allCommands()) {
        const parse = options.parse ?? {};
        const booleans = new Set([...asList(parse.boolean), ...asList(parse.negatable)]);
        const strings = new Set(asList(parse.string));

        for (const [flag, info] of Object.entries(options.usage.flags ?? {})) {
            if (info.type === "boolean" && !booleans.has(flag)) {
                problems.push(`${path} --${flag} is documented as boolean but not parsed as boolean/negatable`);
            }
            if (info.type === "boolean" && strings.has(flag)) {
                problems.push(`${path} --${flag} is documented as boolean but parsed as a string`);
            }
            if (info.type === "string" && booleans.has(flag)) {
                problems.push(`${path} --${flag} is documented as string but parsed as boolean`);
            }
        }
    }

    assertEquals(problems, []);
});

Deno.test("netherite init accepts the flags used by `deno task smoke`", async () => {
    const init = registry.find((command) => internals(command).options.name === "init")!;
    const log = console.log;
    console.log = () => {};

    try {
        // --help makes parse() print usage and return true after validation passes, without running the action.
        const accepted = await init.parse([
            "init", "--name", "Test", "--author", "Author", "--namespace", "cld_test", "--format_version", "latest",
            "--type", "world", "--skinpack", "--vibrant_visuals", "--no-publish", "--help",
        ]);
        assertEquals(accepted, true);
    } finally {
        console.log = log;
    }
});

Deno.test("netherite init leaves --skinpack and --vibrant_visuals undefined when omitted so it can prompt", () => {
    const init = registry.find((command) => internals(command).options.name === "init")!;
    const config = internals(init).options.parse!;

    for (const flag of ["skinpack", "vibrant_visuals"]) {
        assertEquals(parseArgs([], config)[flag], undefined, `${flag} omitted`);
        assertEquals(parseArgs([`--${flag}`], config)[flag], true, `--${flag}`);
        assertEquals(parseArgs([`--no-${flag}`], config)[flag], false, `--no-${flag}`);
    }
});
