import { assertEquals } from "@std/assert";
import { Command, type CommandData } from "../../src/cli/command.ts";

interface TestArgs extends CommandData {
    options: { watch?: boolean; out?: string; help?: boolean };
}

function makeCommand(validate: (args: TestArgs) => boolean = () => true) {
    const calls: TestArgs[] = [];

    const command = new Command<TestArgs>({
        name: "test",
        usage: { usage: "[--watch]", description: "test command" },
        parse: { boolean: ["watch"], string: ["out"], alias: { w: "watch", o: "out" } },
        validateArgs: validate,
        action: (args) => {
            calls.push(args);
        },
    });

    return { command, calls };
}

Deno.test("Command.parse ignores args for other commands", async () => {
    const { command, calls } = makeCommand();
    assertEquals(await command.parse(["other", "--watch"]), false);
    assertEquals(calls.length, 0);
});

Deno.test("Command.parse maps long flags and positional arguments", async () => {
    const { command, calls } = makeCommand();
    assertEquals(await command.parse(["test", "pos", "--watch", "--out", "dir"]), true);

    assertEquals(calls[0].arguments, ["pos"]);
    assertEquals(calls[0].options.watch, true);
    assertEquals(calls[0].options.out, "dir");
});

Deno.test("Command.parse populates the full option name from an alias", async () => {
    const { command, calls } = makeCommand();
    await command.parse(["test", "-w", "-o", "dir"]);

    assertEquals(calls[0].options.watch, true);
    assertEquals(calls[0].options.out, "dir");
});

Deno.test("Command.parse skips the action when validation fails", async () => {
    const { command, calls } = makeCommand(() => false);
    const log = console.log;
    console.log = () => {};

    try {
        assertEquals(await command.parse(["test"]), false);
    } finally {
        console.log = log;
    }

    assertEquals(calls.length, 0);
});
