import { z } from "zod";
import Unifi from "node-unifi";

const inputSchema = z
  .object({
    action: z.enum(["list_clients", "block_client", "unblock_client"]),
    mac: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (
      (val.action === "block_client" || val.action === "unblock_client") &&
      !val.mac
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "mac is required for block/unblock",
        path: ["mac"],
      });
    }
  });

type Input = z.infer<typeof inputSchema>;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

function isOnline(client: Record<string, unknown>): boolean {
  return (
    client.is_online === true ||
    client._online === true ||
    client.state === 1 ||
    client.connected === true
  );
}

function mapClient(client: Record<string, unknown>) {
  const name =
    (client.name as string | undefined) ||
    (client.hostname as string | undefined) ||
    null;
  const mac = (client.mac as string | undefined) || null;
  const ip = (client.ip as string | undefined) || null;
  const network =
    (client.essid as string | undefined) ||
    (client.network as string | undefined) ||
    ((client.is_wired as boolean | undefined) ? "LAN" : null);
  const signalStrength =
    (client.rssi as number | undefined) ??
    (client.signal as number | undefined) ??
    null;

  return {
    name,
    mac,
    ip,
    network,
    signal_strength: signalStrength,
  };
}

async function run(input: Input): Promise<string> {
  const { action, mac } = inputSchema.parse(input);

  const host = requireEnv("UNIFI_IP");
  const port = Number(process.env.UNIFI_PORT || "443");
  const username = requireEnv("UNIFI_USER");
  const password = requireEnv("UNIFI_PASSWORD");

  const controller = new Unifi.Controller({
    host,
    port,
    sslverify: false,
  });

  try {
    await controller.login(username, password);

    if (action === "list_clients") {
      const clients = await controller.getClientDevices();
      const online = Array.isArray(clients)
        ? clients.filter(isOnline).map(mapClient)
        : [];
      return JSON.stringify(online);
    }

    if (action === "block_client") {
      await controller.blockClient(mac);
      return JSON.stringify({ status: "blocked", mac });
    }

    await controller.unblockClient(mac);
    return JSON.stringify({ status: "unblocked", mac });
  } finally {
    try {
      await controller.logout();
    } catch {
      // Best-effort logout to avoid leaking sessions.
    }
  }
}

export const unifiTool = {
  name: "unifi_tool",
  description:
    "Interact with a UniFi Network Controller to list or block/unblock clients.",
  schema: inputSchema,
  run,
};

export default unifiTool;
