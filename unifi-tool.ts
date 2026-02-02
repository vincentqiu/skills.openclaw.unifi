import { z } from "zod";

const queryValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.union([z.string(), z.number(), z.boolean()])),
]);

const querySchema = z.union([z.string(), z.record(z.string(), queryValueSchema)]);

const inputSchema = z.object({
  product: z.enum(["network", "protect", "site_manager"]),
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]).default("GET"),
  path: z.string(),
  query: querySchema.optional(),
  body: z.unknown().optional(),
  mode: z.enum(["local", "cloud", "auto"]).optional(),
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

function buildBaseUrl(base: string): string {
  let url = base.trim();
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = `https://${url}`;
  }
  return url.replace(/\/$/, "");
}

function buildLocalBaseFromHostPort(host: string, port: number): string {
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

function getLocalBase(): string | undefined {
  const base = process.env.UNIFI_LOCAL_BASE_URL;
  if (base) {
    return buildBaseUrl(base);
  }
  const host = process.env.UNIFI_LOCAL_HOST;
  if (!host) {
    return undefined;
  }
  const port = Number(process.env.UNIFI_LOCAL_PORT || "443");
  return buildLocalBaseFromHostPort(host, port);
}

function getCloudBase(): string | undefined {
  const base = process.env.UNIFI_CLOUD_BASE_URL;
  return base ? buildBaseUrl(base) : "https://api.ui.com";
}

function normalizePathFromMaybeUrl(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    const url = new URL(trimmed);
    return `${url.pathname}${url.search}`;
  }
  return normalizePath(trimmed);
}

function getApplicationInfoPath(
  mode: "local" | "cloud",
  product: "network" | "protect"
): string | undefined {
  const env =
    mode === "local"
      ? product === "protect"
        ? process.env.UNIFI_LOCAL_PROTECT_APP_INFO_PATH ||
          process.env.UNIFI_LOCAL_APP_INFO_PATH
        : process.env.UNIFI_LOCAL_APP_INFO_PATH
      : product === "protect"
        ? process.env.UNIFI_CLOUD_PROTECT_APP_INFO_PATH ||
          process.env.UNIFI_CLOUD_APP_INFO_PATH
        : process.env.UNIFI_CLOUD_APP_INFO_PATH;
  return env ? normalizePathFromMaybeUrl(env) : undefined;
}

async function requestWithKey(
  baseUrl: string,
  apiKey: string,
  method: Input["method"],
  path: string,
  query: Query | undefined,
  body: unknown
) {
  const url = new URL(`${baseUrl}${normalizePath(path)}`);
  applyQuery(url, query);

  const headers: Record<string, string> = {
    "X-API-Key": apiKey,
    accept: "application/json",
  };
  if (body !== undefined) {
    headers["content-type"] = "application/json";
  }

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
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
    const err = new Error(`API error ${res.status}: ${msg}`);
    (err as any).status = res.status;
    throw err;
  }
  return payload;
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

async function resolveMode(
  mode: "local" | "cloud" | "auto",
  product: Input["product"]
): Promise<"local" | "cloud"> {
  if (product === "site_manager") {
    if (mode === "local") {
      throw new Error("site_manager supports cloud mode only");
    }
    return "cloud";
  }

  if (mode !== "auto") {
    return mode;
  }

  const localBase = getLocalBase();
  if (!localBase) {
    return "cloud";
  }
  const localKey = process.env.UNIFI_LOCAL_API_KEY;
  if (!localKey) {
    return "cloud";
  }
  const appInfoPath = getApplicationInfoPath(
    "local",
    product === "protect" ? "protect" : "network"
  );
  if (!appInfoPath) {
    throw new Error(
      product === "protect"
        ? "auto mode requires UNIFI_LOCAL_PROTECT_APP_INFO_PATH"
        : "auto mode requires UNIFI_LOCAL_APP_INFO_PATH"
    );
  }
  try {
    await requestWithKey(localBase, localKey, "GET", appInfoPath, undefined, undefined);
    return "local";
  } catch {
    return "cloud";
  }
}

async function run(input: Input): Promise<string> {
  const parsed = inputSchema.parse(input);
  const mode = parsed.mode || "auto";
  const resolved = await resolveMode(mode, parsed.product);

  const apiKeyEnv =
    resolved === "local" ? "UNIFI_LOCAL_API_KEY" : "UNIFI_CLOUD_API_KEY";
  const apiKey = requireEnv(apiKeyEnv);
  const baseUrl =
    resolved === "local" ? getLocalBase() : getCloudBase();
  if (!baseUrl) {
    throw new Error(
      resolved === "local"
        ? "Missing UNIFI_LOCAL_BASE_URL or UNIFI_LOCAL_HOST"
        : "Missing UNIFI_CLOUD_BASE_URL"
    );
  }

  const doRequest = () =>
    requestWithKey(
      baseUrl,
      apiKey,
      parsed.method,
      parsed.path,
      parsed.query,
      parsed.body
    );
  const payload =
    resolved === "local" && process.env.UNIFI_LOCAL_INSECURE_TLS === "1"
      ? await withInsecureTls(doRequest)
      : await doRequest();

  return JSON.stringify(
    typeof payload === "string" ? { data: payload } : payload
  );
}

export const unifiTool = {
  name: "unifi_tool",
  description:
    "Call UniFi Network/Site Manager APIs using API keys (local/cloud/auto).",
  schema: inputSchema,
  run,
};

export default unifiTool;
