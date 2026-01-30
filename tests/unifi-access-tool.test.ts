import { describe, expect, test } from "bun:test";
import net from "node:net";
import { unifiAccessTool } from "../unifi-access-tool";

function hasEnv(names: string[]): boolean {
  return names.every((name) => Boolean(process.env[name]));
}

describe("unifi-access-tool", () => {
  const scope = (process.env.UNIFI_TEST_SCOPE || "all").toLowerCase();
  const scopeAllowsAccess = scope === "all" || scope === "access";
  const accessEnv = ["UNIFI_ACCESS_HOST", "UNIFI_ACCESS_TOKEN"];
  const hasAccess = scopeAllowsAccess && hasEnv(accessEnv);
  const testAccess = hasAccess ? test : test.skip;
  const allowsMutation =
    hasAccess && process.env.UNIFI_ACCESS_MUTATION !== "0";
  const testAccessMutation = allowsMutation ? test : test.skip;
  const enableVerbose = process.env.UNIFI_ACCESS_TEST_VERBOSE !== "0";

  async function runWithLogging(input: Parameters<typeof unifiAccessTool.run>[0]) {
    try {
      return await unifiAccessTool.run(input);
    } catch (error) {
      if (enableVerbose) {
        console.error("Access integration request failed", {
          action: input.action,
          method: input.method,
          path: input.path,
          query: input.query,
          body: input.body,
          error: error instanceof Error ? error.message : String(error),
        });
      }
      throw error;
    }
  }

  function pickId(value: unknown): string | undefined {
    if (!value || typeof value !== "object") {
      return undefined;
    }
    const record = value as Record<string, unknown>;
    const direct =
      (record.id as string | undefined) ||
      (record._id as string | undefined) ||
      (record.uuid as string | undefined) ||
      (record.object_id as string | undefined);
    if (direct) {
      return direct;
    }
    return undefined;
  }

  function pickIds(value: unknown): string[] {
    if (!value) {
      return [];
    }
    if (Array.isArray(value)) {
      return value
        .map((item) => pickId(item))
        .filter((id): id is string => Boolean(id));
    }
    const id = pickId(value);
    return id ? [id] : [];
  }

  function normalizeValue(value: unknown): unknown {
    if (Array.isArray(value)) {
      if (!value.length) {
        return undefined;
      }
      if (typeof value[0] === "object" && value[0] !== null) {
        const ids = value
          .map((item) => pickId(item))
          .filter((id): id is string => Boolean(id));
        return ids.length ? ids : undefined;
      }
      return value;
    }
    if (value && typeof value === "object") {
      return pickId(value);
    }
    if (value === "" || value === null) {
      return undefined;
    }
    return value;
  }

  function isPrimitive(value: unknown): value is string | number | boolean {
    return (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    );
  }

  function isPrimitiveArray(value: unknown): value is Array<string | number | boolean> {
    return (
      Array.isArray(value) &&
      value.every((item) => isPrimitive(item))
    );
  }

  function buildBodyFromSample(
    sample: Record<string, unknown> | undefined,
    keys: string[]
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {};
    if (!sample) {
      return body;
    }
    for (const key of keys) {
      if (sample[key] === undefined) {
        continue;
      }
      const value = normalizeValue(sample[key]);
      if (value !== undefined) {
        body[key] = value;
      }
    }
    return body;
  }

  function buildBodyFromSampleAll(
    sample: Record<string, unknown> | undefined,
    blocklist: Set<string>
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {};
    if (!sample) {
      return body;
    }
    for (const [key, rawValue] of Object.entries(sample)) {
      if (blocklist.has(key)) {
        continue;
      }
      const value = normalizeValue(rawValue);
      if (value === undefined) {
        continue;
      }
      if (isPrimitive(value) || isPrimitiveArray(value)) {
        body[key] = value;
        continue;
      }
      if (Array.isArray(value) || isPrimitive(value)) {
        body[key] = value;
      }
    }
    return body;
  }

  function resolveTimeValue(sampleValue: unknown, date: Date) {
    if (typeof sampleValue === "number") {
      return date.getTime();
    }
    return date.toISOString();
  }

  function applyTimeField(
    body: Record<string, unknown>,
    sample: Record<string, unknown> | undefined,
    key: string,
    date: Date
  ) {
    if (!sample || sample[key] === undefined || !(key in body)) {
      return;
    }
    body[key] = resolveTimeValue(sample[key], date);
  }

  function applyOverrides(
    body: Record<string, unknown>,
    overrides: Record<string, unknown>
  ) {
    for (const [key, value] of Object.entries(overrides)) {
      body[key] = value;
    }
  }

  async function listData(action: Parameters<typeof unifiAccessTool.run>[0]["action"], path: string) {
    const result = await runWithLogging({ action, method: "GET", path });
    const payload = JSON.parse(result);
    if (Array.isArray(payload)) {
      return payload;
    }
    if (Array.isArray(payload?.data)) {
      return payload.data;
    }
    if (Array.isArray(payload?.items)) {
      return payload.items;
    }
    return [];
  }

  async function getDetail(
    action: Parameters<typeof unifiAccessTool.run>[0]["action"],
    path: string
  ) {
    const result = await runWithLogging({ action, method: "GET", path });
    const payload = JSON.parse(result);
    if (payload && typeof payload === "object") {
      return payload.data ?? payload;
    }
    return payload;
  }

  async function firstId(action: Parameters<typeof unifiAccessTool.run>[0]["action"], path: string) {
    const items = await listData(action, path);
    for (const item of items) {
      const id = pickId(item);
      if (id) {
        return id;
      }
    }
    return undefined;
  }

  function pickFirstField<T = string>(item: Record<string, unknown>, keys: string[]) {
    for (const key of keys) {
      const value = item[key];
      if (value) {
        return value as T;
      }
    }
    return undefined;
  }

  testAccess("access host reachable (tcp)", async () => {
    const host = process.env.UNIFI_ACCESS_HOST as string;
    const port = Number(process.env.UNIFI_ACCESS_PORT || "12445");

    await new Promise<void>((resolve, reject) => {
      const socket = net.connect({ host, port });
      const timeout = setTimeout(() => {
        socket.destroy();
        reject(new Error("TCP connect timeout"));
      }, 2000);

      socket.on("connect", () => {
        clearTimeout(timeout);
        socket.end();
        resolve();
      });
      socket.on("error", (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
  });

  testAccess("list doors (integration)", async () => {
    const result = await unifiAccessTool.run({
      action: "space",
      method: "GET",
      path: "/api/v1/developer/doors",
    });
    const parsed = JSON.parse(result);
    expect(parsed).toBeTruthy();
  });

  const hasDoorId = hasAccess && Boolean(process.env.UNIFI_ACCESS_TEST_DOOR_ID);
  const testUnlock = hasDoorId ? test : test.skip;
  testUnlock("unlock door (integration)", async () => {
    const doorId = process.env.UNIFI_ACCESS_TEST_DOOR_ID as string;
    const result = await unifiAccessTool.run({
      action: "space",
      method: "PUT",
      path: `/api/v1/developer/doors/${doorId}/unlock`,
      body: {},
    });
    const parsed = JSON.parse(result);
    expect(parsed).toBeTruthy();
  });

  testAccessMutation("create/update/deactivate user (integration)", async () => {
    const users = await listData("user", "/api/v1/developer/users");
    const sampleUserId = pickId(users[0]);
    const sampleUser =
      sampleUserId !== undefined
        ? ((await getDetail(
            "user",
            `/api/v1/developer/users/${sampleUserId}`
          )) as Record<string, unknown>)
        : (users[0] as Record<string, unknown> | undefined);

    const userBody = buildBodyFromSample(sampleUser, [
      "first_name",
      "last_name",
      "user_email",
      "employee_number",
      "onboard_time",
    ]);
    applyOverrides(userBody, {
      first_name: userBody.first_name ?? "Ada",
      last_name: userBody.last_name ?? "Lovelace",
      user_email: `ada.${Date.now()}@example.test`,
    });
    if ("user_email" in userBody && userBody.user_email === undefined) {
      delete userBody.user_email;
    }
    if (!("onboard_time" in userBody)) {
      userBody.onboard_time = Math.floor(Date.now() / 1000);
    }

    const created = await runWithLogging({
      action: "user",
      method: "POST",
      path: "/api/v1/developer/users",
      body: userBody,
    });
    const createdPayload = JSON.parse(created);
    const userId =
      createdPayload?.data?.id ?? createdPayload?.id ?? createdPayload?.data?._id;
    expect(userId).toBeTruthy();

    const updated = await runWithLogging({
      action: "user",
      method: "PUT",
      path: `/api/v1/developer/users/${userId}`,
      body: {
        first_name: "Ada",
        last_name: "Byron",
      },
    });
    expect(JSON.parse(updated)).toBeTruthy();

    const removed = await runWithLogging({
      action: "user",
      method: "PUT",
      path: `/api/v1/developer/users/${userId}`,
      body: {
        status: "DEACTIVATED",
      },
    });
    expect(JSON.parse(removed)).toBeTruthy();
  });

  testAccessMutation("create/update/delete visitor (integration)", async () => {
    const visitors = await listData("visitor", "/api/v1/developer/visitors");
    const sampleVisitorId = pickId(visitors[0]);
    const sampleVisitor =
      sampleVisitorId !== undefined
        ? ((await getDetail(
            "visitor",
            `/api/v1/developer/visitors/${sampleVisitorId}`
          )) as Record<string, unknown>)
        : (visitors[0] as Record<string, unknown> | undefined);

    const visitorBody = buildBodyFromSample(sampleVisitor, [
      "first_name",
      "last_name",
      "remarks",
      "mobile_phone",
      "email",
      "visitor_company",
      "start_time",
      "end_time",
      "visit_reason",
      "resources",
      "week_schedule",
    ]);
    const now = new Date();
    const end = new Date(now.getTime() + 60 * 60 * 1000);
    visitorBody.start_time = Math.floor(now.getTime() / 1000);
    visitorBody.end_time = Math.floor(end.getTime() / 1000);
    applyOverrides(visitorBody, {
      first_name: visitorBody.first_name ?? "Guest",
      last_name: visitorBody.last_name ?? "One",
      email: visitorBody.email ?? `guest.${Date.now()}@example.test`,
      visit_reason: visitorBody.visit_reason ?? "Interview",
    });

    const created = await runWithLogging({
      action: "visitor",
      method: "POST",
      path: "/api/v1/developer/visitors",
      body: visitorBody,
    });
    const createdPayload = JSON.parse(created);
    const visitorId =
      createdPayload?.data?.id ??
      createdPayload?.id ??
      createdPayload?.data?._id;
    expect(visitorId).toBeTruthy();

    const updated = await runWithLogging({
      action: "visitor",
      method: "PUT",
      path: `/api/v1/developer/visitors/${visitorId}`,
      body: {
        last_name: "Updated",
      },
    });
    expect(JSON.parse(updated)).toBeTruthy();

    const removed = await runWithLogging({
      action: "visitor",
      method: "DELETE",
      path: `/api/v1/developer/visitors/${visitorId}`,
    });
    expect(JSON.parse(removed)).toBeTruthy();
  });

  testAccessMutation("create/update/delete access policy (integration)", async () => {
    const createBody = process.env.UNIFI_ACCESS_TEST_ACCESS_POLICY_BODY
      ? JSON.parse(process.env.UNIFI_ACCESS_TEST_ACCESS_POLICY_BODY)
      : undefined;
    const updateBody = process.env.UNIFI_ACCESS_TEST_ACCESS_POLICY_UPDATE_BODY
      ? JSON.parse(process.env.UNIFI_ACCESS_TEST_ACCESS_POLICY_UPDATE_BODY)
      : undefined;

    const doorGroups = await listData("space", "/api/v1/developer/door_groups");
    const policies = await listData(
      "access_policy",
      "/api/v1/developer/access_policies"
    );
    const samplePolicy = policies[0] as Record<string, unknown> | undefined;
    const scheduleId =
      samplePolicy &&
      pickFirstField<string>(samplePolicy, [
        "schedule_id",
        "time_schedule_id",
        "time_schedule_ids",
        "schedule_ids",
      ]);

    const resourceFromPolicy = samplePolicy
      ? pickFirstField(samplePolicy, ["resources"])
      : undefined;
    const doorGroupId = pickId(doorGroups[0]);
    const resourceFallback = doorGroupId
      ? [{ id: doorGroupId, type: "door_group" }]
      : [];

    const resolvedCreateBody =
      createBody ??
      ({
        name: `Policy ${Date.now()}`,
        resource: Array.isArray(resourceFromPolicy)
          ? resourceFromPolicy
          : resourceFallback,
        ...(scheduleId ? { schedule_id: scheduleId } : {}),
      } as Record<string, unknown>);
    const resolvedUpdateBody =
      updateBody ??
      ({
        name: `Policy Updated ${Date.now()}`,
      } as Record<string, unknown>);

    const created = await runWithLogging({
      action: "access_policy",
      method: "POST",
      path: "/api/v1/developer/access_policies",
      body: resolvedCreateBody,
    });
    const createdPayload = JSON.parse(created);
    const policyId =
      createdPayload?.data?.id ??
      createdPayload?.id ??
      createdPayload?.data?._id;
    expect(policyId).toBeTruthy();

    const updated = await runWithLogging({
      action: "access_policy",
      method: "PUT",
      path: `/api/v1/developer/access_policies/${policyId}`,
      body: resolvedUpdateBody,
    });
    expect(JSON.parse(updated)).toBeTruthy();

    const removed = await runWithLogging({
      action: "access_policy",
      method: "DELETE",
      path: `/api/v1/developer/access_policies/${policyId}`,
    });
    expect(JSON.parse(removed)).toBeTruthy();
  });
});
