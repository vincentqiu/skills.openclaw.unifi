import { describe, expect, test } from "bun:test";
import { unifiTool } from "../unifi-tool";

describe("unifi-tool (unit)", () => {
  test("accepts network request payload", () => {
    const parsed = unifiTool.schema.parse({
      product: "network",
      method: "GET",
      path: "/api/network/application-info",
    });
    expect(parsed.product).toBe("network");
  });

  test("accepts protect request payload", () => {
    const parsed = unifiTool.schema.parse({
      product: "protect",
      method: "GET",
      path: "/proxy/protect/integration/v1/meta/info",
    });
    expect(parsed.product).toBe("protect");
  });

  test("rejects invalid product", () => {
    const result = unifiTool.schema.safeParse({
      product: "invalid",
      method: "GET",
      path: "/api/network/application-info",
    });
    expect(result.success).toBeFalse();
  });

  test("rejects unknown method", () => {
    const result = unifiTool.schema.safeParse({
      product: "network",
      method: "TRACE",
      path: "/api/network/application-info",
    });
    expect(result.success).toBeFalse();
  });
});
