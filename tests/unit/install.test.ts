import { assertEquals } from "@std/assert";
import { NET_HOSTS } from "../../src/cli/utils/install.ts";

Deno.test("install task allows the same hosts as installNetherite", async () => {
    const config = JSON.parse(await Deno.readTextFile(new URL("../../deno.json", import.meta.url)));
    const hosts = (config.tasks.install as string).match(/--allow-net=(\S+)/)?.[1].split(",");
    assertEquals(hosts?.toSorted(), NET_HOSTS.toSorted());
});
