import { beforeEach, afterEach, describe, expect, test } from "bun:test";
import { runCli } from "../cli";
import { unifiAccessTool } from "../unifi-access-tool";
import { mkdtempSync, readFileSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

type AccessInput = Parameters<typeof unifiAccessTool.run>[0];

describe("cli (unit)", () => {
  let originalExit: typeof process.exit;
  let originalRun: typeof unifiAccessTool.run;
  let originalFetch: typeof fetch;
  let captured: AccessInput | null;

  beforeEach(() => {
    originalExit = process.exit;
    process.exit = ((code?: number) => {
      throw new Error(`exit:${code ?? 0}`);
    }) as typeof process.exit;
    originalRun = unifiAccessTool.run;
    originalFetch = globalThis.fetch;
    captured = null;
    process.env.UNIFI_ACCESS_HOST = "access.example.test";
    process.env.UNIFI_ACCESS_TOKEN = "token";
  });

  afterEach(() => {
    process.exit = originalExit;
    unifiAccessTool.run = originalRun;
    globalThis.fetch = originalFetch;
  });

  function stubAccessRun() {
    unifiAccessTool.run = async (input: AccessInput) => {
      captured = input;
      return JSON.stringify({ ok: true });
    };
  }

  test("emergency keep_unlock maps to space emergency PUT", async () => {
    stubAccessRun();
    await runCli(["access", "emergency", "keep_unlock"]);
    expect(captured).toEqual({
      action: "space",
      method: "PUT",
      path: "/api/v1/developer/doors/settings/emergency",
      body: { lockdown: false, evacuation: true },
    });
  });

  test("emergency custom uses explicit lockdown/evacuation flags", async () => {
    stubAccessRun();
    await runCli([
      "access",
      "emergency",
      "custom",
      "--lockdown",
      "true",
      "--evacuation",
      "false",
    ]);
    expect(captured?.body).toEqual({
      lockdown: true,
      evacuation: false,
    });
  });

  test("emergency restore maps to release state", async () => {
    stubAccessRun();
    await runCli(["access", "emergency", "restore"]);
    expect(captured).toEqual({
      action: "space",
      method: "PUT",
      path: "/api/v1/developer/doors/settings/emergency",
      body: { lockdown: false, evacuation: false },
    });
  });

  test("logs export maps to system_log export path", async () => {
    stubAccessRun();
    await runCli(["access", "logs", "export"]);
    expect(captured).toEqual({
      action: "system_log",
      method: "GET",
      path: "/api/v1/developer/system/logs/export",
      query: undefined,
    });
  });

  test("identity assign-user builds identity path", async () => {
    stubAccessRun();
    await runCli([
      "access",
      "identity",
      "assign-user",
      "user-123",
      "--body",
      '{"resource_ids":["res-1"]}',
    ]);
    expect(captured).toEqual({
      action: "unifi_identity",
      method: "POST",
      path: "/api/v1/developer/users/user-123/identity/assignments",
      query: undefined,
      body: { resource_ids: ["res-1"] },
    });
  });

  test("policy schedule create applies holiday_group_id", async () => {
    stubAccessRun();
    await runCli([
      "access",
      "policy",
      "schedule",
      "create",
      "--body",
      '{"name":"schedule-1"}',
      "--holiday-group-id",
      "holiday-1",
    ]);
    expect(captured).toEqual({
      action: "access_policy",
      method: "POST",
      path: "/api/v1/developer/access_policies/schedules",
      body: { name: "schedule-1", holiday_group_id: "holiday-1" },
    });
  });

  test("credential qr-download writes binary file", async () => {
    const dir = mkdtempSync(join(tmpdir(), "unifi-cli-"));
    const outPath = join(dir, "qr.png");
    globalThis.fetch = async () =>
      new Response(Uint8Array.from([1, 2, 3]), { status: 200 });

    await runCli([
      "access",
      "credential",
      "qr-download",
      "qr-1",
      "--out",
      outPath,
    ]);

    const bytes = readFileSync(outPath);
    expect(bytes.length).toBe(3);
  });

  test("credential nfc-import uploads CSV", async () => {
    const dir = mkdtempSync(join(tmpdir(), "unifi-cli-"));
    const csvPath = join(dir, "nfcs.csv");
    writeFileSync(csvPath, "068E2836,alias1\n068E2839,alias2\n");

    let fetchedUrl: string | undefined;
    globalThis.fetch = async (input: RequestInfo | URL) => {
      fetchedUrl = input.toString();
      return new Response(JSON.stringify({ code: "SUCCESS", data: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    await runCli(["access", "credential", "nfc-import", csvPath]);
    expect(fetchedUrl).toContain("/api/v1/developer/credentials/nfc_cards/import");
  });
});
