import { z } from "zod";

const queryValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.union([z.string(), z.number(), z.boolean()])),
]);

const querySchema = z.union([z.string(), z.record(z.string(), queryValueSchema)]);

const inputSchema = z.object({
  action: z.enum([
    "user",
    "visitor",
    "access_policy",
    "credential",
    "space",
    "device",
    "system_log",
    "unifi_identity",
    "notification",
    "api_server",
  ]),
  method: z.enum(["GET", "POST", "PUT", "DELETE"]).default("GET"),
  path: z.string(),
  query: querySchema.optional(),
  body: z.unknown().optional(),
});

type Input = z.infer<typeof inputSchema>;
type Query = z.infer<typeof querySchema>;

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

function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    throw new Error("path must be relative, not a full URL");
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function hasIdentitySegment(path: string): boolean {
  return /\/identity(\/|$)/.test(path);
}

function assertPathAllowed(action: Input["action"], path: string): void {
  if (!path.startsWith("/api/v1/developer/")) {
    throw new Error("path must start with /api/v1/developer/");
  }

  const startsWithAny = (prefixes: string[]) =>
    prefixes.some((prefix) => path.startsWith(prefix));

  switch (action) {
    case "user":
      if (hasIdentitySegment(path)) {
        throw new Error("identity endpoints must use action unifi_identity");
      }
      if (
        !startsWithAny([
          "/api/v1/developer/users",
          "/api/v1/developer/user_groups",
        ])
      ) {
        throw new Error("path not allowed for action user");
      }
      return;
    case "visitor":
      if (!startsWithAny(["/api/v1/developer/visitors"])) {
        throw new Error("path not allowed for action visitor");
      }
      return;
    case "access_policy":
      if (!startsWithAny(["/api/v1/developer/access_policies"])) {
        throw new Error("path not allowed for action access_policy");
      }
      return;
    case "credential":
      if (!startsWithAny(["/api/v1/developer/credentials"])) {
        throw new Error("path not allowed for action credential");
      }
      return;
    case "space":
      if (
        !startsWithAny([
          "/api/v1/developer/door_groups",
          "/api/v1/developer/doors",
        ])
      ) {
        throw new Error("path not allowed for action space");
      }
      return;
    case "device":
      if (!startsWithAny(["/api/v1/developer/devices"])) {
        throw new Error("path not allowed for action device");
      }
      return;
    case "system_log":
      if (!startsWithAny(["/api/v1/developer/system/logs"])) {
        throw new Error("path not allowed for action system_log");
      }
      return;
    case "unifi_identity":
      if (
        !startsWithAny([
          "/api/v1/developer/users/",
          "/api/v1/developer/user_groups/",
        ]) ||
        !hasIdentitySegment(path)
      ) {
        throw new Error("path not allowed for action unifi_identity");
      }
      return;
    case "notification":
      if (!startsWithAny(["/api/v1/developer/webhooks"])) {
        throw new Error("path not allowed for action notification");
      }
      return;
    case "api_server":
      if (
        !startsWithAny([
          "/api/v1/developer/api_server",
          "/api/v1/developer/system/static",
        ])
      ) {
        throw new Error("path not allowed for action api_server");
      }
      return;
    default:
      throw new Error("unsupported action");
  }
}

function applyQuery(url: URL, query: Query | undefined) {
  if (!query) {
    return;
  }
  if (typeof query === "string") {
    const raw = query.startsWith("?") ? query.slice(1) : query;
    url.search = raw;
    return;
  }
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        url.searchParams.append(key, String(item));
      }
    } else {
      url.searchParams.set(key, String(value));
    }
  }
}

async function accessRequest(input: Input) {
  const host = requireEnv("UNIFI_ACCESS_HOST");
  const port = Number(process.env.UNIFI_ACCESS_PORT || "12445");
  const token = requireEnv("UNIFI_ACCESS_TOKEN");

  const base = buildAccessBase(host, port);
  const path = normalizePath(input.path);
  assertPathAllowed(input.action, path);

  const url = new URL(`${base}${path}`);
  applyQuery(url, input.query);

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    accept: "application/json",
  };
  if (input.body !== undefined) {
    headers["content-type"] = "application/json";
  }

  const prevReject = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  try {
    const res = await fetch(url.toString(), {
      method: input.method,
      headers,
      body: input.body !== undefined ? JSON.stringify(input.body) : undefined,
    });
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
    if (typeof payload === "object" && payload && payload.code) {
      if (payload.code !== "SUCCESS") {
        throw new Error(
          `Access API error: ${payload.code}${
            payload.msg ? ` ${payload.msg}` : ""
          }`
        );
      }
    }
    return payload;
  } finally {
    if (prevReject === undefined) {
      delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
    } else {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = prevReject;
    }
  }
}

async function run(input: Input): Promise<string> {
  const parsed = inputSchema.parse(input);
  const payload = await accessRequest(parsed);
  return JSON.stringify(
    typeof payload === "string" ? { data: payload } : payload
  );
}

export const unifiAccessTool = {
  name: "unifi_access_tool",
  description:
    "Call UniFi Access APIs by category (user, visitor, access_policy, credential, space, device, system_log, unifi_identity, notification, api_server).",
  schema: inputSchema,
  run,
};

export default unifiAccessTool;
