import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { unifiAccessTool } from "../unifi-access-tool";

type FetchCapture = {
  url: string;
  options?: RequestInit;
};

const envKeys = ["UNIFI_ACCESS_HOST", "UNIFI_ACCESS_PORT", "UNIFI_ACCESS_TOKEN"];

function setEnv(values: Record<string, string>) {
  for (const key of envKeys) {
    if (values[key] !== undefined) {
      process.env[key] = values[key];
    }
  }
}

function restoreEnv(prev: Record<string, string | undefined>) {
  for (const key of envKeys) {
    const value = prev[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

describe("unifi-access-tool (unit)", () => {
  let prevEnv: Record<string, string | undefined>;
  let prevFetch: typeof fetch;
  let lastRequest: FetchCapture | null;

  beforeEach(() => {
    prevEnv = {};
    for (const key of envKeys) {
      prevEnv[key] = process.env[key];
    }
    prevFetch = globalThis.fetch;
    lastRequest = null;
    setEnv({
      UNIFI_ACCESS_HOST: "access.example.test",
      UNIFI_ACCESS_PORT: "12445",
      UNIFI_ACCESS_TOKEN: "token-value",
    });
  });

  afterEach(() => {
    restoreEnv(prevEnv);
    globalThis.fetch = prevFetch;
  });

  function mockFetch(response: Response) {
    globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      lastRequest = { url, options: init };
      return Promise.resolve(response);
    };
  }

  function mockFetchSequence(responses: Response[], requests: FetchCapture[]) {
    let index = 0;
    globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      const capture = { url, options: init };
      lastRequest = capture;
      requests.push(capture);
      const response = responses[Math.min(index, responses.length - 1)];
      index += 1;
      return Promise.resolve(response);
    };
  }

  test("builds base URL and normalizes path", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "space",
      path: "api/v1/developer/doors",
    });

    expect(lastRequest).toBeTruthy();
    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/doors"
    );
    expect(lastRequest?.options?.method).toBe("GET");
    const headers = lastRequest?.options?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer token-value");
    expect(headers["content-type"]).toBeUndefined();
  });

  test("applies query parameters (arrays + scalars)", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "space",
      path: "/api/v1/developer/doors",
      query: { tag: ["a", "b"], active: true, count: 2 },
    });

    const url = new URL(lastRequest?.url || "");
    expect(url.searchParams.getAll("tag")).toEqual(["a", "b"]);
    expect(url.searchParams.get("active")).toBe("true");
    expect(url.searchParams.get("count")).toBe("2");
  });

  test("rejects full URL paths", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await expect(
      unifiAccessTool.run({
        action: "space",
        path: "https://evil.test/api/v1/developer/doors",
      })
    ).rejects.toThrow("path must be relative, not a full URL");
  });

  test("rejects disallowed action/path combinations", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await expect(
      unifiAccessTool.run({
        action: "device",
        path: "/api/v1/developer/doors",
      })
    ).rejects.toThrow("path not allowed for action device");
  });

  test("allows visitor paths under /visitors", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "visitor",
      path: "/api/v1/developer/visitors",
    });

    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/visitors"
    );
  });

  test("allows user paths under /users and /user_groups", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "user",
      path: "/api/v1/developer/users",
    });
    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/users"
    );

    await unifiAccessTool.run({
      action: "user",
      path: "/api/v1/developer/user_groups",
    });
    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/user_groups"
    );
  });

  test("rejects identity paths when action is user", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await expect(
      unifiAccessTool.run({
        action: "user",
        path: "/api/v1/developer/users/123/identity",
      })
    ).rejects.toThrow("identity endpoints must use action unifi_identity");
  });

  test("allows credential paths under /credentials", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "credential",
      path: "/api/v1/developer/credentials",
    });

    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/credentials"
    );
  });

  test("allows device paths under /devices", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "device",
      path: "/api/v1/developer/devices",
    });

    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/devices"
    );
  });

  test("allows identity paths for unifi_identity action", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "unifi_identity",
      path: "/api/v1/developer/users/123/identity",
    });
    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/users/123/identity"
    );

    await unifiAccessTool.run({
      action: "unifi_identity",
      path: "/api/v1/developer/user_groups/456/identity",
    });
    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/user_groups/456/identity"
    );
  });

  test("rejects non-identity paths for unifi_identity action", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await expect(
      unifiAccessTool.run({
        action: "unifi_identity",
        path: "/api/v1/developer/users/123",
      })
    ).rejects.toThrow("path not allowed for action unifi_identity");
  });

  test("allows access policy paths under /access_policies", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "access_policy",
      path: "/api/v1/developer/access_policies",
    });

    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/access_policies"
    );
  });

  test("allows space paths under /doors and /door_groups", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "space",
      path: "/api/v1/developer/doors",
    });
    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/doors"
    );

    await unifiAccessTool.run({
      action: "space",
      path: "/api/v1/developer/door_groups",
    });
    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/door_groups"
    );
  });

  test("allows system_log paths under /system/logs", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "system_log",
      path: "/api/v1/developer/system/logs",
    });

    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/system/logs"
    );
  });

  test("allows notification paths under /webhooks", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "notification",
      path: "/api/v1/developer/webhooks",
    });

    expect(lastRequest?.url).toBe(
      "https://access.example.test:12445/api/v1/developer/webhooks"
    );
  });

  test("supports CRUD methods across access categories", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    const cases: Array<{
      action: Parameters<typeof unifiAccessTool.run>[0]["action"];
      path: string;
    }> = [
      { action: "user", path: "/api/v1/developer/users" },
      { action: "visitor", path: "/api/v1/developer/visitors" },
      { action: "access_policy", path: "/api/v1/developer/access_policies" },
      { action: "credential", path: "/api/v1/developer/credentials" },
      { action: "space", path: "/api/v1/developer/doors" },
      { action: "device", path: "/api/v1/developer/devices" },
      { action: "system_log", path: "/api/v1/developer/system/logs" },
      { action: "unifi_identity", path: "/api/v1/developer/users/1/identity" },
      { action: "notification", path: "/api/v1/developer/webhooks" },
      { action: "api_server", path: "/api/v1/developer/api_server" },
    ];

    const methods: Array<"GET" | "POST" | "PUT" | "DELETE"> = [
      "GET",
      "POST",
      "PUT",
      "DELETE",
    ];

    for (const { action, path } of cases) {
      for (const method of methods) {
        const body = method === "GET" || method === "DELETE" ? undefined : { ok: true };
        await unifiAccessTool.run({ action, method, path, body });
        expect(lastRequest?.options?.method).toBe(method);
        if (body) {
          expect(lastRequest?.options?.body).toBe(JSON.stringify(body));
          const headers = lastRequest?.options?.headers as Record<string, string>;
          expect(headers["content-type"]).toBe("application/json");
        }
      }
    }
  });

  test("creates, updates, and deletes user and visitor", async () => {
    const requests: FetchCapture[] = [];
    mockFetchSequence(
      [
        new Response(JSON.stringify({ code: "SUCCESS", data: { id: "u-1" } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
        new Response(JSON.stringify({ code: "SUCCESS" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
        new Response(JSON.stringify({ code: "SUCCESS" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
        new Response(JSON.stringify({ code: "SUCCESS", data: { id: "v-1" } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
        new Response(JSON.stringify({ code: "SUCCESS" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
        new Response(JSON.stringify({ code: "SUCCESS" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      ],
      requests
    );

    const userCreate = await unifiAccessTool.run({
      action: "user",
      method: "POST",
      path: "/api/v1/developer/users",
      body: {
        first_name: "Ada",
        last_name: "Lovelace",
        email: "ada@example.test",
      },
    });
    const userId = JSON.parse(userCreate).data?.id;
    await unifiAccessTool.run({
      action: "user",
      method: "PUT",
      path: `/api/v1/developer/users/${userId}`,
      body: { first_name: "Ada", last_name: "Byron" },
    });
    await unifiAccessTool.run({
      action: "user",
      method: "DELETE",
      path: `/api/v1/developer/users/${userId}`,
    });

    const visitorCreate = await unifiAccessTool.run({
      action: "visitor",
      method: "POST",
      path: "/api/v1/developer/visitors",
      body: {
        name: "Guest One",
        email: "guest1@example.test",
      },
    });
    const visitorId = JSON.parse(visitorCreate).data?.id;
    await unifiAccessTool.run({
      action: "visitor",
      method: "PUT",
      path: `/api/v1/developer/visitors/${visitorId}`,
      body: { name: "Guest One Updated" },
    });
    await unifiAccessTool.run({
      action: "visitor",
      method: "DELETE",
      path: `/api/v1/developer/visitors/${visitorId}`,
    });

    expect(requests[0]?.options?.method).toBe("POST");
    expect(requests[1]?.options?.method).toBe("PUT");
    expect(requests[2]?.options?.method).toBe("DELETE");
    expect(requests[3]?.options?.method).toBe("POST");
    expect(requests[4]?.options?.method).toBe("PUT");
    expect(requests[5]?.options?.method).toBe("DELETE");
  });

  test("surfaces access API errors from non-2xx responses", async () => {
    mockFetch(
      new Response(JSON.stringify({ msg: "bad" }), {
        status: 403,
        headers: { "content-type": "application/json" },
      })
    );

    await expect(
      unifiAccessTool.run({
        action: "space",
        path: "/api/v1/developer/doors",
      })
    ).rejects.toThrow("Access API error 403: bad");
  });

  test("rejects payloads with non-success code", async () => {
    mockFetch(
      new Response(JSON.stringify({ code: "FAIL", msg: "nope" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await expect(
      unifiAccessTool.run({
        action: "space",
        path: "/api/v1/developer/doors",
      })
    ).rejects.toThrow("Access API error: FAIL nope");
  });

  test("wraps text payloads in data field", async () => {
    mockFetch(
      new Response("hello", {
        status: 200,
        headers: { "content-type": "text/plain" },
      })
    );

    const result = await unifiAccessTool.run({
      action: "space",
      path: "/api/v1/developer/doors",
    });

    expect(JSON.parse(result)).toEqual({ data: "hello" });
  });

  test("serializes body and sets content-type", async () => {
    mockFetch(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );

    await unifiAccessTool.run({
      action: "space",
      method: "PUT",
      path: "/api/v1/developer/doors/1/unlock",
      body: { a: 1 },
    });

    const headers = lastRequest?.options?.headers as Record<string, string>;
    expect(headers["content-type"]).toBe("application/json");
    expect(lastRequest?.options?.body).toBe(JSON.stringify({ a: 1 }));
  });
});
