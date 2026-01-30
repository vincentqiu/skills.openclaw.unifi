import { describe, expect, test } from "bun:test";
import { unifiTool } from "../unifi-tool";

describe("unifi-tool (unit)", () => {
  test("requires mac for block/unblock actions", () => {
    const blocked = unifiTool.schema.safeParse({ action: "block_client" });
    expect(blocked.success).toBeFalse();
    if (!blocked.success) {
      expect(blocked.error.issues[0]?.path).toEqual(["mac"]);
    }

    const unblocked = unifiTool.schema.safeParse({ action: "unblock_client" });
    expect(unblocked.success).toBeFalse();
    if (!unblocked.success) {
      expect(unblocked.error.issues[0]?.path).toEqual(["mac"]);
    }
  });

  test("accepts list_clients without mac", () => {
    const parsed = unifiTool.schema.parse({ action: "list_clients" });
    expect(parsed).toEqual({ action: "list_clients" });
  });

  test("rejects unknown actions", () => {
    const result = unifiTool.schema.safeParse({
      action: "reboot_client",
    });
    expect(result.success).toBeFalse();
  });
});
