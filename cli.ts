#!/usr/bin/env npx tsx
/**
 * UniFi CLI - Clawdbot Skill Entry Point
 * 
 * Config: ~/.config/unifi/config.json
 * 
 * Usage:
 *   unifi access <action> <method> <path>  # Call Access API
 *   unifi network api <method> <path>      # Call Network API
 *   unifi site-manager api <method> <path> # Call Site Manager API
 */

import { unifiTool } from "./unifi-tool.js";
import { unifiAccessTool } from "./unifi-access-tool.js";
import { resolve, dirname, join } from "path";
import { pathToFileURL } from "url";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";
import { homedir } from "os";

interface UnifiConfig {
  access?: {
    host?: string;
    port?: number;
    token?: string;
  };
  unifi?: {
    mode?: "local" | "cloud" | "auto";
    local?: {
      host?: string;
      port?: number;
      apikey?: string;
      base_url?: string;
      application_info_path?: string;
      protect_application_info_path?: string;
    };
    cloud?: {
      apikey?: string;
      base_url?: string;
      application_info_path?: string;
      protect_application_info_path?: string;
      console_id?: string;
    };
  };
}

// Load config from ~/.config/unifi/config.json
function loadConfig(): UnifiConfig {
  const configPath = resolve(homedir(), ".config/unifi/config.json");
  if (existsSync(configPath)) {
    try {
      const content = readFileSync(configPath, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      console.error(`Warning: Failed to parse ${configPath}`);
    }
  }
  return {};
}

// Apply config to environment variables (without overriding existing)
function applyConfigToEnv(config: UnifiConfig) {
  // Access API
  if (config.access) {
    if (config.access.host && !process.env.UNIFI_ACCESS_HOST) {
      process.env.UNIFI_ACCESS_HOST = config.access.host;
    }
    if (config.access.port && !process.env.UNIFI_ACCESS_PORT) {
      process.env.UNIFI_ACCESS_PORT = String(config.access.port);
    }
    if (config.access.token && !process.env.UNIFI_ACCESS_TOKEN) {
      process.env.UNIFI_ACCESS_TOKEN = config.access.token;
    }
  }
  
  // UniFi API (Network + Protect)
  if (config.unifi) {
    if (config.unifi.mode && !process.env.UNIFI_MODE) {
      process.env.UNIFI_MODE = config.unifi.mode;
    }
    if (config.unifi.local) {
      if (config.unifi.local.host && !process.env.UNIFI_LOCAL_HOST) {
        process.env.UNIFI_LOCAL_HOST = config.unifi.local.host;
      }
      if (config.unifi.local.port && !process.env.UNIFI_LOCAL_PORT) {
        process.env.UNIFI_LOCAL_PORT = String(config.unifi.local.port);
      }
      if (config.unifi.local.apikey && !process.env.UNIFI_LOCAL_API_KEY) {
        process.env.UNIFI_LOCAL_API_KEY = config.unifi.local.apikey;
      }
      if (config.unifi.local.base_url && !process.env.UNIFI_LOCAL_BASE_URL) {
        process.env.UNIFI_LOCAL_BASE_URL = config.unifi.local.base_url;
      }
      if (
        config.unifi.local.application_info_path &&
        !process.env.UNIFI_LOCAL_APP_INFO_PATH
      ) {
        process.env.UNIFI_LOCAL_APP_INFO_PATH =
          config.unifi.local.application_info_path;
      }
      if (
        config.unifi.local.protect_application_info_path &&
        !process.env.UNIFI_LOCAL_PROTECT_APP_INFO_PATH
      ) {
        process.env.UNIFI_LOCAL_PROTECT_APP_INFO_PATH =
          config.unifi.local.protect_application_info_path;
      }
    }
    if (config.unifi.cloud) {
      if (config.unifi.cloud.apikey && !process.env.UNIFI_CLOUD_API_KEY) {
        process.env.UNIFI_CLOUD_API_KEY = config.unifi.cloud.apikey;
      }
      if (config.unifi.cloud.base_url && !process.env.UNIFI_CLOUD_BASE_URL) {
        process.env.UNIFI_CLOUD_BASE_URL = config.unifi.cloud.base_url;
      }
      if (
        config.unifi.cloud.application_info_path &&
        !process.env.UNIFI_CLOUD_APP_INFO_PATH
      ) {
        process.env.UNIFI_CLOUD_APP_INFO_PATH =
          config.unifi.cloud.application_info_path;
      }
      if (
        config.unifi.cloud.protect_application_info_path &&
        !process.env.UNIFI_CLOUD_PROTECT_APP_INFO_PATH
      ) {
        process.env.UNIFI_CLOUD_PROTECT_APP_INFO_PATH =
          config.unifi.cloud.protect_application_info_path;
      }
      if (config.unifi.cloud.console_id && !process.env.UNIFI_CLOUD_CONSOLE_ID) {
        process.env.UNIFI_CLOUD_CONSOLE_ID = config.unifi.cloud.console_id;
      }
    }
  }
}

// Load config and apply
const config = loadConfig();
applyConfigToEnv(config);

function printUsage() {
  console.log(`UniFi CLI - Clawdbot Skill

Config: ~/.config/unifi/config.json

Usage:
  unifi access <action> <method> <path> [--query key=val] [--body '{}']
  unifi access emergency <get|keep_lock|keep_unlock|lock_early|restore|custom> [--lockdown true|false --evacuation true|false]
  unifi access logs [export] [--query key=val]
  unifi access identity <invite|resources|assign-user|list-user|assign-group|list-group> [id] [--body '{}'] [--query key=val]
  unifi access credential qr-download <id> [--out file]
  unifi access credential nfc-import <csv-path>
  unifi access policy <list|get|create|update|delete> [id] [--body '{}'] [--schedule-id ID|--schedule-name NAME] [--resource type:id,...]
  unifi access policy schedule <list|get|create|update|delete> [id] [--body '{}'] [--holiday-group-id ID|--holiday-group-name NAME]
  unifi access policy holiday <list|get|create|update|delete> [id] [--body '{}']
  unifi network api <method> <path> [--mode local|cloud|auto] [--query key=val] [--body '{}']
                                         Call UniFi Network API
  unifi protect api <method> <path> [--mode local|cloud|auto] [--query key=val] [--body '{}']
                                         Call UniFi Protect API
  unifi site-manager api <method> <path> [--query key=val] [--body '{}']
                                         Call UniFi Site Manager API (cloud only)
  unifi connector <console-id> <network|protect> <method> <path> [--console-id id] [--query key=val] [--body '{}']
                                         Call Network/Protect via Cloud Connector
  unifi config                            Show config file path and status
  
Access Actions:
  user, visitor, access_policy, credential, space,
  device, system_log, unifi_identity, notification, api_server

Examples:
  unifi access device GET /api/v1/developer/devices
  unifi access space GET /api/v1/developer/doors
  unifi access user GET /api/v1/developer/users
  unifi access emergency get
  unifi access emergency keep_unlock
  unifi access emergency restore
  unifi access emergency custom --lockdown true --evacuation false
  unifi access logs --query "topic=door.unlock"
  unifi access identity invite --body '{"emails":["a@example.com"]}'
  unifi access identity resources --query "resource_type=wifi"
  unifi access identity assign-user <user-id> --body '{"resource_ids":["..."]}'
  unifi access identity list-user <user-id>
  unifi access identity assign-group <group-id> --body '{"resource_ids":["..."]}'
  unifi access identity list-group <group-id>
  unifi access credential qr-download 15a90692-6f3b-4e1c-9886-bcd15e9c3f2d --out visitor_qr_code.png
  unifi access credential nfc-import /path/to/nfcs.csv
  unifi access policy list
  unifi access policy create --body '{"name":"Policy","resource":[{"type":"door_group","id":"..."}]}' --schedule-name "Always Access"
  unifi access policy schedule list
  unifi access policy holiday list
  unifi network api GET /proxy/network/integration/v1/info
  unifi protect api GET /proxy/protect/integration/v1/meta/info
  unifi site-manager api GET /v1/sites
  unifi connector <console-id> network GET /network/integration/v1/sites
  unifi connector <console-id> protect GET /protect/integration/v1/meta/info
`);
}

function printConfigStatus() {
  const configPath = resolve(homedir(), ".config/unifi/config.json");
  console.log(`Config file: ${configPath}`);
  console.log(`Exists: ${existsSync(configPath) ? "✅ Yes" : "❌ No"}`);
  console.log();
  
  if (config.access?.host && config.access?.token) {
    console.log("Access API: ✅ Configured");
    console.log(`  Host: ${config.access.host}:${config.access.port || 12445}`);
  } else {
    console.log("Access API: ❌ Not configured");
  }
  
  if (config.unifi?.local?.apikey || config.unifi?.cloud?.apikey) {
    console.log("UniFi API (Network/Site Manager): ✅ Configured");
    if (config.unifi?.local?.apikey) {
      console.log(
        `  Local: ${config.unifi?.local?.base_url || config.unifi?.local?.host || "configured"}`
      );
    }
    if (config.unifi?.cloud?.apikey) {
      console.log(
        `  Cloud: ${config.unifi?.cloud?.base_url || "configured"}`
      );
    }
  } else {
    console.log("UniFi API (Network/Site Manager): ❌ Not configured");
  }
}

function parseArgs(
  args: string[]
): { flags: Record<string, string>; positional: string[] } {
  const flags: Record<string, string> = {};
  const positional: string[] = [];
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = "true";
      }
    } else {
      positional.push(arg);
    }
  }
  
  return { flags, positional };
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

function buildAccessBase(host: string, port: number): string {
  let base = host.trim();
  if (!base.startsWith("http://") && !base.startsWith("https://")) {
    base = `https://${base}`;
  }
  const url = new URL(base);
  if (!url.port) {
    url.port = String(port);
  }
  return url.toString().replace(/\/$/, "");
}

async function withInsecureTls<T>(fn: () => Promise<T>): Promise<T> {
  const prevReject = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  try {
    return await fn();
  } finally {
    if (prevReject === undefined) {
      delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
    } else {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = prevReject;
    }
  }
}

function parseJsonBody(raw: string | undefined) {
  if (!raw) {
    return undefined;
  }
  try {
    return JSON.parse(raw);
  } catch {
    console.error("Error: --body must be valid JSON");
    process.exit(1);
  }
}

function ensureDir(path: string) {
  if (!existsSync(path)) {
    mkdirSync(path, { recursive: true });
  }
}

function validateNfcCsv(csvText: string) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    throw new Error("CSV is empty");
  }

  const aliases = new Set<string>();
  for (const [index, line] of lines.entries()) {
    const parts = line.split(",");
    if (parts.length < 1 || parts.length > 2) {
      throw new Error(`CSV line ${index + 1} must be \"nfc_id,alias\"`);
    }
    const nfcId = (parts[0] || "").trim();
    const alias = (parts[1] || "").trim();
    if (!nfcId) {
      throw new Error(`CSV line ${index + 1} missing nfc_id`);
    }
    if (alias) {
      if (aliases.has(alias)) {
        throw new Error(`CSV alias duplicated: ${alias}`);
      }
      aliases.add(alias);
    }
  }
}

function parseResourceList(raw: string | undefined) {
  if (!raw) {
    return undefined;
  }
  const items = raw.split(",").map((item) => item.trim()).filter(Boolean);
  if (!items.length) {
    return undefined;
  }
  const resources: Array<{ id: string; type: string }> = [];
  for (const item of items) {
    const [type, id] = item.split(":");
    if (!type || !id) {
      console.error("Error: --resource must be type:id, e.g. door:ID");
      process.exit(1);
    }
    resources.push({ type, id });
  }
  return resources;
}

async function resolveIdByName(
  name: string,
  path: string
): Promise<string | undefined> {
  const result = await unifiAccessTool.run({
    action: "access_policy",
    method: "GET",
    path,
  });
  const payload = JSON.parse(result);
  const items = Array.isArray(payload?.data) ? payload.data : payload;
  if (!Array.isArray(items)) {
    return undefined;
  }
  const found = items.find((item) => item && item.name === name);
  return found?.id;
}

export async function runCli(args: string[]) {
  
  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    printUsage();
    process.exit(0);
  }
  
  const [subsystem, ...rest] = args;
  
  try {
    if (subsystem === "config") {
      printConfigStatus();
      return;
    }
    
    if (subsystem === "network") {
      const { flags, positional } = parseArgs(rest);
      const [action, method, path] = positional;

      if (action !== "api") {
        console.error("Error: network requires 'api' action");
        process.exit(1);
      }
      if (!method || !path) {
        console.error("Error: network api requires <method> <path>");
        process.exit(1);
      }
      const mode = (flags.mode || process.env.UNIFI_MODE || "auto").toLowerCase();
      if (!["local", "cloud", "auto"].includes(mode)) {
        console.error("Error: --mode must be local|cloud|auto");
        process.exit(1);
      }
      const body = parseJsonBody(flags.body);
      let query: Record<string, string> | undefined;
      if (flags.query) {
        query = {};
        for (const pair of flags.query.split("&")) {
          const [k, v] = pair.split("=");
          if (k) query[k] = v || "";
        }
      }

      const result = await unifiTool.run({
        product: "network",
        method: method.toUpperCase() as any,
        path,
        query,
        body,
        mode: mode as any,
      });
      console.log(result);
      
    } else if (subsystem === "protect") {
      const { flags, positional } = parseArgs(rest);
      const [action, method, path] = positional;

      if (action !== "api") {
        console.error("Error: protect requires 'api' action");
        process.exit(1);
      }
      if (!method || !path) {
        console.error("Error: protect api requires <method> <path>");
        process.exit(1);
      }
      const mode = (flags.mode || process.env.UNIFI_MODE || "auto").toLowerCase();
      if (!["local", "cloud", "auto"].includes(mode)) {
        console.error("Error: --mode must be local|cloud|auto");
        process.exit(1);
      }
      const body = parseJsonBody(flags.body);
      let query: Record<string, string> | undefined;
      if (flags.query) {
        query = {};
        for (const pair of flags.query.split("&")) {
          const [k, v] = pair.split("=");
          if (k) query[k] = v || "";
        }
      }

      const result = await unifiTool.run({
        product: "protect",
        method: method.toUpperCase() as any,
        path,
        query,
        body,
        mode: mode as any,
      });
      console.log(result);

    } else if (subsystem === "site-manager") {
      const { flags, positional } = parseArgs(rest);
      const [action, method, path] = positional;
      if (action !== "api") {
        console.error("Error: site-manager requires 'api' action");
        process.exit(1);
      }
      if (!method || !path) {
        console.error("Error: site-manager api requires <method> <path>");
        process.exit(1);
      }
      const body = parseJsonBody(flags.body);
      let query: Record<string, string> | undefined;
      if (flags.query) {
        query = {};
        for (const pair of flags.query.split("&")) {
          const [k, v] = pair.split("=");
          if (k) query[k] = v || "";
        }
      }

      const result = await unifiTool.run({
        product: "site_manager",
        method: method.toUpperCase() as any,
        path,
        query,
        body,
        mode: "cloud",
      });
      console.log(result);
    } else if (subsystem === "connector") {
      const { flags, positional } = parseArgs(rest);
      const [consoleIdArg, product, method, path] = positional;
      const consoleId =
        flags["console-id"] || consoleIdArg || process.env.UNIFI_CLOUD_CONSOLE_ID;
      if (!consoleId || !product || !method || !path) {
        console.error(
          "Error: connector requires <console-id> <network|protect> <method> <path>"
        );
        process.exit(1);
      }
      if (product !== "network" && product !== "protect") {
        console.error("Error: connector product must be network|protect");
        process.exit(1);
      }
      const body = parseJsonBody(flags.body);
      let query: Record<string, string> | undefined;
      if (flags.query) {
        query = {};
        for (const pair of flags.query.split("&")) {
          const [k, v] = pair.split("=");
          if (k) query[k] = v || "";
        }
      }
      const normalizedPath = path.startsWith("/") ? path : `/${path}`;
      const connectorPath = normalizedPath.startsWith("/proxy/")
        ? `/v1/connector/consoles/${consoleId}${normalizedPath}`
        : `/v1/connector/consoles/${consoleId}/proxy/${product}${normalizedPath}`;
      const result = await unifiTool.run({
        product: "site_manager",
        method: method.toUpperCase() as any,
        path: connectorPath,
        query,
        body,
        mode: "cloud",
      });
      console.log(result);
    } else if (subsystem === "access") {
      const { flags, positional } = parseArgs(rest);
      const [action, method, path, extra] = positional;
      const body = parseJsonBody(flags.body);
      
      // Parse query string from flags
      let query: Record<string, string> | undefined;
      if (flags.query) {
        query = {};
        for (const pair of flags.query.split("&")) {
          const [k, v] = pair.split("=");
          if (k) query[k] = v || "";
        }
      }
      
      if (!action) {
        console.error("Error: access requires <action> <method> <path>");
        console.error("Example: unifi access user GET /api/v1/developer/users");
        process.exit(1);
      }

      if (action === "emergency") {
        const mode = (method || "").toLowerCase();
        const validModes = [
          "get",
          "keep_lock",
          "keep_unlock",
          "lock_early",
          "restore",
          "custom",
        ];
        if (!validModes.includes(mode)) {
          console.error(
            "Error: emergency requires <get|keep_lock|keep_unlock|lock_early|restore|custom>"
          );
          process.exit(1);
        }

        let emergencyBody: Record<string, unknown> | undefined;
        if (mode !== "get") {
          if (mode === "keep_lock") {
            emergencyBody = { lockdown: true, evacuation: false };
          } else if (mode === "keep_unlock") {
            emergencyBody = { lockdown: false, evacuation: true };
          } else if (mode === "lock_early") {
            emergencyBody = { lockdown: false, evacuation: false };
          } else if (mode === "restore") {
            emergencyBody = { lockdown: false, evacuation: false };
          } else if (mode === "custom") {
            const rawLockdown = flags.lockdown;
            const rawEvacuation = flags.evacuation;
            if (rawLockdown === undefined && rawEvacuation === undefined) {
              console.error(
                "Error: custom requires --lockdown and/or --evacuation"
              );
              process.exit(1);
            }
            const parseBool = (value: string, name: string) => {
              if (value === "true") return true;
              if (value === "false") return false;
              console.error(`Error: --${name} must be true or false`);
              process.exit(1);
            };
            emergencyBody = {
              lockdown:
                rawLockdown === undefined
                  ? false
                  : parseBool(rawLockdown, "lockdown"),
              evacuation:
                rawEvacuation === undefined
                  ? false
                  : parseBool(rawEvacuation, "evacuation"),
            };
          }
        }

        const result = await unifiAccessTool.run({
          action: "space",
          method: mode === "get" ? "GET" : "PUT",
          path: "/api/v1/developer/doors/settings/emergency",
          body: emergencyBody,
        });
        console.log(result);
        return;
      }

      if (action === "logs") {
        const sub = (method || "").toLowerCase();
        const logPath =
          sub === "export"
            ? "/api/v1/developer/system/logs/export"
            : "/api/v1/developer/system/logs";
        const result = await unifiAccessTool.run({
          action: "system_log",
          method: "GET",
          path: logPath,
          query,
        });
        console.log(result);
        return;
      }

      if (action === "identity") {
        const sub = (method || "").toLowerCase();
        const id = path;
        const requiresBody = sub === "invite" || sub === "assign-user" || sub === "assign-group";
        if (requiresBody && !body) {
          console.error("Error: identity action requires --body JSON");
          process.exit(1);
        }
        if ((sub === "assign-user" || sub === "list-user") && !id) {
          console.error("Error: identity assign-user/list-user requires <user-id>");
          process.exit(1);
        }
        if ((sub === "assign-group" || sub === "list-group") && !id) {
          console.error("Error: identity assign-group/list-group requires <group-id>");
          process.exit(1);
        }

        let identityPath: string;
        let identityMethod: "GET" | "POST";
        switch (sub) {
          case "invite":
            identityPath = "/api/v1/developer/users/identity/invitations";
            identityMethod = "POST";
            break;
          case "resources":
            identityPath = "/api/v1/developer/users/identity/assignments";
            identityMethod = "GET";
            break;
          case "assign-user":
            identityPath = `/api/v1/developer/users/${id}/identity/assignments`;
            identityMethod = "POST";
            break;
          case "list-user":
            identityPath = `/api/v1/developer/users/${id}/identity/assignments`;
            identityMethod = "GET";
            break;
          case "assign-group":
            identityPath = `/api/v1/developer/user_groups/${id}/identity/assignments`;
            identityMethod = "POST";
            break;
          case "list-group":
            identityPath = `/api/v1/developer/user_groups/${id}/identity/assignments`;
            identityMethod = "GET";
            break;
          default:
            console.error(
              "Error: identity requires <invite|resources|assign-user|list-user|assign-group|list-group>"
            );
            process.exit(1);
        }

        const result = await unifiAccessTool.run({
          action: "unifi_identity",
          method: identityMethod,
          path: identityPath,
          query,
          body,
        });
        console.log(result);
        return;
      }

      if (action === "policy") {
        const sub = (method || "").toLowerCase();
        const op = (path || "").toLowerCase();
        const id = extra || flags.id;
        const scheduleId =
          flags["schedule-id"] ||
          (flags["schedule-name"]
            ? await resolveIdByName(
                flags["schedule-name"],
                "/api/v1/developer/access_policies/schedules"
              )
            : undefined);
        const holidayGroupId =
          flags["holiday-group-id"] ||
          (flags["holiday-group-name"]
            ? await resolveIdByName(
                flags["holiday-group-name"],
                "/api/v1/developer/access_policies/holiday_groups"
              )
            : undefined);
        const resources = parseResourceList(flags.resource);

        if (sub === "schedule") {
          if (!op) {
            console.error("Error: policy schedule requires <list|get|create|update|delete>");
            process.exit(1);
          }
          const scheduleBody = { ...(body as Record<string, unknown> | undefined) };
          if (holidayGroupId) {
            scheduleBody.holiday_group_id = holidayGroupId;
          }
          if (op === "list") {
            const result = await unifiAccessTool.run({
              action: "access_policy",
              method: "GET",
              path: "/api/v1/developer/access_policies/schedules",
            });
            console.log(result);
            return;
          }
          if (!id && (op === "get" || op === "update" || op === "delete")) {
            console.error("Error: policy schedule requires <id>");
            process.exit(1);
          }
          const schedulePath =
            op === "list" || op === "create"
              ? "/api/v1/developer/access_policies/schedules"
              : `/api/v1/developer/access_policies/schedules/${id}`;
          const scheduleMethod =
            op === "get" ? "GET" : op === "create" ? "POST" : op === "update" ? "PUT" : "DELETE";
          if (op === "create" || op === "update") {
            if (!body) {
              console.error("Error: policy schedule create/update requires --body JSON");
              process.exit(1);
            }
          }
          const result = await unifiAccessTool.run({
            action: "access_policy",
            method: scheduleMethod as any,
            path: schedulePath,
            body: op === "create" || op === "update" ? scheduleBody : undefined,
          });
          console.log(result);
          return;
        }

        if (sub === "holiday") {
          if (!op) {
            console.error("Error: policy holiday requires <list|get|create|update|delete>");
            process.exit(1);
          }
          if (op === "list") {
            const result = await unifiAccessTool.run({
              action: "access_policy",
              method: "GET",
              path: "/api/v1/developer/access_policies/holiday_groups",
            });
            console.log(result);
            return;
          }
          if (!id && (op === "get" || op === "update" || op === "delete")) {
            console.error("Error: policy holiday requires <id>");
            process.exit(1);
          }
          const holidayPath =
            op === "list"
              ? "/api/v1/developer/access_policies/holiday_groups"
              : `/api/v1/developer/access_policies/holiday_groups/${id}`;
          const holidayMethod =
            op === "get" ? "GET" : op === "create" ? "POST" : op === "update" ? "PUT" : "DELETE";
          if (op === "create" || op === "update") {
            if (!body) {
              console.error("Error: policy holiday create/update requires --body JSON");
              process.exit(1);
            }
          }
          const result = await unifiAccessTool.run({
            action: "access_policy",
            method: holidayMethod as any,
            path: holidayPath,
            body: op === "create" || op === "update" ? body : undefined,
          });
          console.log(result);
          return;
        }

        if (!sub) {
          console.error("Error: policy requires <list|get|create|update|delete|schedule|holiday>");
          process.exit(1);
        }

        const policyBody = { ...(body as Record<string, unknown> | undefined) };
        if (scheduleId) {
          policyBody.schedule_id = scheduleId;
        }
        if (resources) {
          policyBody.resource = resources;
        }
        if (sub === "list") {
          const result = await unifiAccessTool.run({
            action: "access_policy",
            method: "GET",
            path: "/api/v1/developer/access_policies",
          });
          console.log(result);
          return;
        }
        if (!path && (sub === "get" || sub === "update" || sub === "delete")) {
          console.error("Error: policy requires <id>");
          process.exit(1);
        }
        const policyPath =
          sub === "list"
            ? "/api/v1/developer/access_policies"
            : `/api/v1/developer/access_policies/${path}`;
        const policyMethod =
          sub === "get" ? "GET" : sub === "create" ? "POST" : sub === "update" ? "PUT" : "DELETE";
        if (sub === "create" || sub === "update") {
          if (!body) {
            console.error("Error: policy create/update requires --body JSON");
            process.exit(1);
          }
        }
        const result = await unifiAccessTool.run({
          action: "access_policy",
          method: policyMethod as any,
          path: policyPath,
          body: sub === "create" || sub === "update" ? policyBody : undefined,
        });
        console.log(result);
        return;
      }

      if (action === "credential") {
        const sub = (method || "").toLowerCase();
        if (sub === "qr-download" || sub === "nfc-import") {
          const host = requireEnv("UNIFI_ACCESS_HOST");
          const port = Number(process.env.UNIFI_ACCESS_PORT || "12445");
          const token = requireEnv("UNIFI_ACCESS_TOKEN");
          const base = buildAccessBase(host, port);
          const headers: Record<string, string> = {
            Authorization: `Bearer ${token}`,
          };

          if (sub === "qr-download") {
            if (!path) {
              console.error("Error: credential qr-download requires <id>");
              process.exit(1);
            }
            const defaultDir = resolve(process.cwd(), "downloads");
            const out = flags.out || join(defaultDir, `qr_${path}.png`);
            ensureDir(dirname(out));
            const url = `${base}/api/v1/developer/credentials/qr_codes/download/${path}`;
            const res = await withInsecureTls(() =>
              fetch(url, { method: "GET", headers })
            );
            if (!res.ok) {
              const msg = await res.text().catch(() => "unknown");
              throw new Error(`Access API error ${res.status}: ${msg}`);
            }
            const buf = Buffer.from(await res.arrayBuffer());
            writeFileSync(out, buf);
            console.log(JSON.stringify({ status: "downloaded", path: out }));
            return;
          }

          if (sub === "nfc-import") {
            if (!path) {
              console.error("Error: credential nfc-import requires <csv-path>");
              process.exit(1);
            }
            const fileText = readFileSync(path, "utf-8");
            try {
              validateNfcCsv(fileText);
            } catch (err) {
              console.error(
                `Error: NFC CSV validation failed: ${
                  err instanceof Error ? err.message : String(err)
                }`
              );
              process.exit(1);
            }
            const form = new FormData();
            const fileBuf = Buffer.from(fileText, "utf-8");
            const fileName = path.split("/").pop() || "nfcs.csv";
            const blob = new Blob([fileBuf], { type: "text/csv" });
            form.append("file", blob, fileName);
            const url = `${base}/api/v1/developer/credentials/nfc_cards/import`;
            const res = await withInsecureTls(() =>
              fetch(url, { method: "POST", headers, body: form })
            );
            const contentType = res.headers.get("content-type") || "";
            const payload = contentType.includes("application/json")
              ? await res.json().catch(() => ({}))
              : await res.text();
            if (!res.ok) {
              const msg =
                typeof payload === "object" && payload
                  ? payload.msg || payload.code || "unknown"
                  : String(payload || "unknown");
              throw new Error(`Access API error ${res.status}: ${msg}`);
            }
            console.log(
              JSON.stringify(
                typeof payload === "string" ? { data: payload } : payload
              )
            );
            return;
          }
        }
      }

      if (!method || !path) {
        console.error("Error: access requires <action> <method> <path>");
        console.error("Example: unifi access user GET /api/v1/developer/users");
        process.exit(1);
      }

      const validActions = [
        "user", "visitor", "access_policy", "credential", "space",
        "device", "system_log", "unifi_identity", "notification", "api_server"
      ] as const;
      
      if (!validActions.includes(action as any)) {
        console.error(`Error: Invalid action '${action}'`);
        console.error(`Valid actions: ${validActions.join(", ")}`);
        process.exit(1);
      }
      
      const validMethods = ["GET", "POST", "PUT", "DELETE"] as const;
      const upperMethod = method.toUpperCase();
      
      if (!validMethods.includes(upperMethod as any)) {
        console.error(`Error: Invalid method '${method}'`);
        console.error(`Valid methods: ${validMethods.join(", ")}`);
        process.exit(1);
      }
      
      const result = await unifiAccessTool.run({
        action: action as any,
        method: upperMethod as any,
        path,
        query,
        body,
      });
      console.log(result);
      
    } else {
      console.error(
        `Error: Unknown subsystem '${subsystem}'. Use: access, network, protect, site-manager, connector, config`
      );
      process.exit(1);
    }
    
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : error}`);
    process.exit(1);
  }
}

async function main() {
  await runCli(process.argv.slice(2));
}

const entryPath = process.argv[1];
if (entryPath && pathToFileURL(entryPath).href === import.meta.url) {
  main();
}
