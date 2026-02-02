import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "fs";
import { homedir } from "os";
import { resolve } from "path";
import { unifiTool } from "../unifi-tool";

function hasEnv(names: string[]): boolean {
  return names.every((name) => Boolean(process.env[name]));
}

function asArray(payload: any): any[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && Array.isArray(payload.data)) {
    return payload.data;
  }
  return [];
}

async function runSiteManager(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown
) {
  const result = await unifiTool.run({
    product: "site_manager",
    method,
    path,
    mode: "cloud",
    body,
  });
  return JSON.parse(result);
}

describe("site-manager (integration)", () => {
  const configPath = resolve(homedir(), ".config/unifi/config.json");
  if (!process.env.UNIFI_CLOUD_API_KEY && existsSync(configPath)) {
    try {
      const content = readFileSync(configPath, "utf-8");
      const parsed = JSON.parse(content);
      const cloudKey = parsed?.unifi?.cloud?.apikey;
      if (cloudKey) {
        process.env.UNIFI_CLOUD_API_KEY = cloudKey;
      }
    } catch {
      // Ignore config parse errors in tests.
    }
  }

  const scope = (process.env.UNIFI_TEST_SCOPE || "all").toLowerCase();
  const scopeAllows = scope === "all" || scope === "site_manager";
  const hasCloud = hasEnv(["UNIFI_CLOUD_API_KEY"]);
  const run = scopeAllows && hasCloud ? test : test.skip;

  const runSlow = process.env.UNIFI_SITE_MANAGER_SLOW === "1" ? run : test.skip;

  runSlow("list hosts", async () => {
    const payload = await runSiteManager("GET", "/v1/hosts");
    expect(payload).toBeTruthy();
  }, 30000);

  runSlow("get host by id (first host)", async () => {
    const payload = await runSiteManager("GET", "/v1/hosts");
    const hosts = asArray(payload);
    if (!hosts.length || !hosts[0]?.id) {
      return;
    }
    const detail = await runSiteManager("GET", `/v1/hosts/${hosts[0].id}`);
    expect(detail).toBeTruthy();
  }, 30000);

  run("list sites", async () => {
    const payload = await runSiteManager("GET", "/v1/sites");
    expect(payload).toBeTruthy();
  }, 30000);

  runSlow("list devices", async () => {
    const payload = await runSiteManager("GET", "/v1/devices");
    expect(payload).toBeTruthy();
  }, 30000);

  const ispType = process.env.UNIFI_SITE_MANAGER_ISP_TYPE;
  const runIsp = ispType ? run : test.skip;
  runIsp("get isp metrics", async () => {
    const payload = await runSiteManager("GET", `/v1/isp-metrics/${ispType}`);
    expect(payload).toBeTruthy();
  });

  const ispQueryBody = process.env.UNIFI_SITE_MANAGER_ISP_QUERY_BODY;
  const runIspQuery = ispType && ispQueryBody ? run : test.skip;
  runIspQuery("query isp metrics", async () => {
    const body = JSON.parse(ispQueryBody as string);
    const payload = await runSiteManager(
      "POST",
      `/v1/isp-metrics/${ispType}/query`,
      body
    );
    expect(payload).toBeTruthy();
  });

  run("list sd-wan configs", async () => {
    const payload = await runSiteManager("GET", "/v1/sd-wan-configs");
    expect(payload).toBeTruthy();
  });

  run("get sd-wan config by id (first)", async () => {
    const payload = await runSiteManager("GET", "/v1/sd-wan-configs");
    const configs = asArray(payload);
    if (!configs.length || !configs[0]?.id) {
      return;
    }
    const detail = await runSiteManager(
      "GET",
      `/v1/sd-wan-configs/${configs[0].id}`
    );
    expect(detail).toBeTruthy();
  });

  run("get sd-wan config status by id (first)", async () => {
    const payload = await runSiteManager("GET", "/v1/sd-wan-configs");
    const configs = asArray(payload);
    if (!configs.length || !configs[0]?.id) {
      return;
    }
    const detail = await runSiteManager(
      "GET",
      `/v1/sd-wan-configs/${configs[0].id}/status`
    );
    expect(detail).toBeTruthy();
  });
});
