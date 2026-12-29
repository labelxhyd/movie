import { beforeEach, expect, test, vi } from "vitest";
import { safeNext } from "@/lib/safe-next";
import { finishGoogle, startGoogle } from "@/modules/accounts/google";

beforeEach(() => {
  vi.stubEnv("GOOGLE_CLIENT_ID", "id");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
  vi.stubEnv("APP_URL", "https://site.test/");
});

test("start sends Google our address, a state and a challenge, never the verifier", () => {
  const start = startGoogle()!;
  const q = new URL(start.url).searchParams;
  expect(q.get("redirect_uri")).toBe("https://site.test/auth/google/callback");
  expect(q.get("state")).toBe(start.state);
  expect(q.get("code_challenge_method")).toBe("S256");
  expect(start.url).not.toContain(start.verifier);
});
test("Google is off when keys are missing", () => {
  vi.stubEnv("GOOGLE_CLIENT_ID", "");
  expect(startGoogle()).toBeNull();
});
test("finish returns the profile and passes the verifier", async () => {
  const calls: string[] = [];
  const fake = (async (url: string, init?: RequestInit) => {
    calls.push(String(init?.body ?? ""));
    return Response.json(
      url.includes("token")
        ? { access_token: "t" }
        : { sub: "1", email: "a@b.com", email_verified: true, name: "A" },
    );
  }) as typeof fetch;
  expect(await finishGoogle("c", "v", fake)).toEqual({ sub: "1", email: "a@b.com", emailVerified: true, name: "A" });
  expect(calls[0]).toContain("code_verifier=v");
});
test("finish fails when Google refuses", async () => {
  const fake = (async () => new Response("no", { status: 400 })) as unknown as typeof fetch;
  await expect(finishGoogle("c", "v", fake)).rejects.toThrow("400");
});
test("the return address always stays on our site", () => {
  for (const bad of ["//bad.com", "/\\bad.com", "https://bad.com", "/\t/bad.com", "/x/..//bad.com", "", null, undefined, ["/a"]]) {
    expect(safeNext(bad)).toBe("/dashboard");
  }
  expect(safeNext("/owner?tab=1")).toBe("/owner?tab=1");
});
