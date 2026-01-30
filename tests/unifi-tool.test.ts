import { describe, expect, test } from "bun:test";
import { unifiTool } from "../unifi-tool";

function hasEnv(names: string[]): boolean {
  return names.every((name) => Boolean(process.env[name]));
}

describe("unifi-tool (network)", () => {
  const scope = (process.env.UNIFI_TEST_SCOPE || "all").toLowerCase();
  const scopeAllowsNetwork = scope === "all" || scope === "network";
  const networkEnv = ["UNIFI_IP", "UNIFI_USER", "UNIFI_PASSWORD"];
  const hasNetwork = scopeAllowsNetwork && hasEnv(networkEnv);
  const testNetwork = hasNetwork ? test : test.skip;

  testNetwork("list_clients (integration)", async () => {
    const result = await unifiTool.run({ action: "list_clients" });
    const parsed = JSON.parse(result);
    expect(Array.isArray(parsed)).toBeTrue();
  });

  const hasMac = hasNetwork && Boolean(process.env.UNIFI_TEST_MAC);
  const testBlock = hasMac ? test : test.skip;
  testBlock("block/unblock client (integration)", async () => {
    const mac = process.env.UNIFI_TEST_MAC as string;
    const blocked = await unifiTool.run({
      action: "block_client",
      mac,
    });
    expect(JSON.parse(blocked)).toEqual({ status: "blocked", mac });

    const unblocked = await unifiTool.run({
      action: "unblock_client",
      mac,
    });
    expect(JSON.parse(unblocked)).toEqual({ status: "unblocked", mac });
  });
});
