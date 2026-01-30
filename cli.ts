#!/usr/bin/env npx tsx
/**
 * UniFi CLI - Clawdbot Skill Entry Point
 * 
 * Config: ~/.config/unifi/config.json
 * 
 * Usage:
 *   unifi access <action> <method> <path>  # Call Access API
 *   unifi network list                     # List online clients
 *   unifi network block <mac>              # Block a client
 *   unifi network unblock <mac>            # Unblock a client
 */

import { unifiTool } from "./unifi-tool.js";
import { unifiAccessTool } from "./unifi-access-tool.js";
import { resolve } from "path";
import { existsSync, readFileSync } from "fs";
import { homedir } from "os";

interface UnifiConfig {
  access?: {
    host?: string;
    port?: number;
    token?: string;
  };
  unifi?: {
    host?: string;
    port?: number;
    username?: string;
    password?: string;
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
    if (config.unifi.host && !process.env.UNIFI_IP) {
      process.env.UNIFI_IP = config.unifi.host;
    }
    if (config.unifi.port && !process.env.UNIFI_PORT) {
      process.env.UNIFI_PORT = String(config.unifi.port);
    }
    if (config.unifi.username && !process.env.UNIFI_USER) {
      process.env.UNIFI_USER = config.unifi.username;
    }
    if (config.unifi.password && !process.env.UNIFI_PASSWORD) {
      process.env.UNIFI_PASSWORD = config.unifi.password;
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
  unifi network list                      List online clients
  unifi network block <mac>               Block a client by MAC
  unifi network unblock <mac>             Unblock a client by MAC
  unifi config                            Show config file path and status
  
Access Actions:
  user, visitor, access_policy, credential, space, 
  device, system_log, unifi_identity, notification, api_server

Examples:
  unifi access device GET /api/v1/developer/devices
  unifi access space GET /api/v1/developer/doors
  unifi access user GET /api/v1/developer/users
  unifi network list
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
  
  if (config.unifi?.host && config.unifi?.username && config.unifi?.password) {
    console.log("UniFi API (Network/Protect): ✅ Configured");
    console.log(`  Host: ${config.unifi.host}:${config.unifi.port || 443}`);
  } else {
    console.log("UniFi API (Network/Protect): ❌ Not configured");
  }
}

function parseArgs(args: string[]): { flags: Record<string, string>; positional: string[] } {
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

async function main() {
  const args = process.argv.slice(2);
  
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
      const [action, mac] = rest;
      
      if (!action) {
        console.error("Error: Missing action. Use: list, block, unblock");
        process.exit(1);
      }
      
      let toolAction: "list_clients" | "block_client" | "unblock_client";
      
      switch (action) {
        case "list":
          toolAction = "list_clients";
          break;
        case "block":
          if (!mac) {
            console.error("Error: MAC address required for block");
            process.exit(1);
          }
          toolAction = "block_client";
          break;
        case "unblock":
          if (!mac) {
            console.error("Error: MAC address required for unblock");
            process.exit(1);
          }
          toolAction = "unblock_client";
          break;
        default:
          console.error(`Error: Unknown action '${action}'. Use: list, block, unblock`);
          process.exit(1);
      }
      
      const result = await unifiTool.run({ action: toolAction, mac });
      console.log(result);
      
    } else if (subsystem === "access") {
      const { flags, positional } = parseArgs(rest);
      const [action, method, path] = positional;
      
      if (!action || !method || !path) {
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
      
      // Parse query string from flags
      let query: Record<string, string> | undefined;
      if (flags.query) {
        query = {};
        for (const pair of flags.query.split("&")) {
          const [k, v] = pair.split("=");
          if (k) query[k] = v || "";
        }
      }
      
      // Parse body from flags
      let body: unknown;
      if (flags.body) {
        try {
          body = JSON.parse(flags.body);
        } catch {
          console.error("Error: --body must be valid JSON");
          process.exit(1);
        }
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
      console.error(`Error: Unknown subsystem '${subsystem}'. Use: access, network, config`);
      process.exit(1);
    }
    
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : error}`);
    process.exit(1);
  }
}

main();
