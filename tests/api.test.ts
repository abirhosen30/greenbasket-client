import assert from "node:assert/strict";
import test from "node:test";
import { ApiClientError, apiFetch } from "../src/lib/api";
import { useAuthStore } from "../src/store/useAuthStore";

const DEMO_USER = {
  _id: "u1",
  name: "Nadia Rahman",
  email: "nadia.rahman@example.test",
  photoUrl: "https://example.com/p.jpg",
  role: "CUSTOMER" as const,
  isActive: true,
};

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

test("1. Successful refresh on 401 retries original request once and preserves credentials", async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; credentials?: RequestCredentials }> = [];
  let protectedAttempts = 0;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, credentials: init?.credentials });

    if (url.endsWith("/auth/me")) {
      protectedAttempts += 1;
      if (protectedAttempts === 1) {
        return jsonResponse(401, { success: false, message: "Expired" });
      }
      return jsonResponse(200, { success: true, message: "OK", data: DEMO_USER });
    }

    if (url.endsWith("/auth/refresh")) {
      return jsonResponse(200, { success: true, message: "Refreshed", data: { user: DEMO_USER } });
    }

    throw new Error(`Unexpected URL: ${url}`);
  }) as typeof fetch;

  try {
    const res = await apiFetch<{ success: boolean; data: typeof DEMO_USER }>("/auth/me");
    assert.equal(res.data.email, DEMO_USER.email);
    assert.equal(calls.length, 3);
    assert.ok(calls.every((c) => c.credentials === "include"));
    assert.equal(calls[1].url.endsWith("/auth/refresh"), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("2. Failed refresh clears Zustand auth store and throws 401", async () => {
  const originalFetch = globalThis.fetch;
  useAuthStore.getState().setUser(DEMO_USER);
  assert.notEqual(useAuthStore.getState().user, null);

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/auth/refresh")) {
      return jsonResponse(401, { success: false, message: "Revoked" });
    }
    return jsonResponse(401, { success: false, message: "Expired" });
  }) as typeof fetch;

  try {
    await assert.rejects(
      () => apiFetch("/orders/my"),
      (err: unknown) => err instanceof ApiClientError && err.status === 401
    );
    assert.equal(useAuthStore.getState().user, null);
    assert.equal(useAuthStore.getState().isHydrated, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("3. Three simultaneous 401 responses trigger only ONE /auth/refresh request", async () => {
  const originalFetch = globalThis.fetch;
  let refreshCount = 0;
  const attemptMap = new Map<string, number>();

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/auth/refresh")) {
      refreshCount += 1;
      await new Promise((r) => setTimeout(r, 25));
      return jsonResponse(200, { success: true, message: "Refreshed", data: { user: DEMO_USER } });
    }

    const prev = attemptMap.get(url) ?? 0;
    attemptMap.set(url, prev + 1);
    if (prev === 0) {
      return jsonResponse(401, { success: false, message: "Expired" });
    }
    return jsonResponse(200, { success: true, message: "OK", data: { ok: true } });
  }) as typeof fetch;

  try {
    const results = await Promise.all([
      apiFetch<{ success: boolean }>("/auth/me"),
      apiFetch<{ success: boolean }>("/cart"),
      apiFetch<{ success: boolean }>("/orders/my"),
    ]);
    assert.equal(results.every((r) => r.success), true);
    assert.equal(refreshCount, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("4. Retried request returning 401 does NOT trigger infinite refresh loops", async () => {
  const originalFetch = globalThis.fetch;
  let refreshCount = 0;
  let meCount = 0;

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/auth/refresh")) {
      refreshCount += 1;
      return jsonResponse(200, { success: true, message: "Refreshed", data: { user: DEMO_USER } });
    }
    meCount += 1;
    return jsonResponse(401, { success: false, message: "Still unauthorized" });
  }) as typeof fetch;

  try {
    await assert.rejects(
      () => apiFetch("/auth/me"),
      (err: unknown) => err instanceof ApiClientError && err.status === 401
    );
    assert.equal(refreshCount, 1);
    assert.equal(meCount, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("5. Login, register, Google login, and logout do NOT trigger automatic refresh on 401", async () => {
  const originalFetch = globalThis.fetch;
  let refreshCount = 0;

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/auth/refresh")) {
      refreshCount += 1;
    }
    return jsonResponse(401, { success: false, message: "Invalid credentials" });
  }) as typeof fetch;

  try {
    for (const ep of ["/auth/login", "/auth/register", "/auth/google", "/auth/logout"]) {
      await assert.rejects(() => apiFetch(ep, { method: "POST" }));
    }
    assert.equal(refreshCount, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
