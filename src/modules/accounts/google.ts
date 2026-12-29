import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { env } from "@/lib/env";
import type { GoogleProfile } from "./users";

const redirectUri = () => `${env.appUrl}/auth/google/callback`;

export function startGoogle() {
  const google = env.google;
  if (!google) return null;
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: google.clientId,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return { url: url.toString(), state, verifier };
}

const Token = z.object({ access_token: z.string() });
const Profile = z.object({
  sub: z.string().min(1),
  email: z.email(),
  email_verified: z.boolean(),
  name: z.string().optional(),
});

/** Swaps Google's one-time code for the person's profile. Throws if Google refuses. */
export async function finishGoogle(
  code: string,
  verifier: string,
  request: typeof fetch = fetch,
): Promise<GoogleProfile> {
  const google = env.google;
  if (!google) throw new Error("Google login is not set up.");
  const signal = AbortSignal.timeout(10_000);
  const token = await request("https://oauth2.googleapis.com/token", {
    method: "POST",
    signal,
    body: new URLSearchParams({
      code,
      client_id: google.clientId,
      client_secret: google.clientSecret,
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  if (!token.ok) throw new Error(`Google token request failed (${token.status}).`);
  const { access_token } = Token.parse(await token.json());
  const info = await request("https://openidconnect.googleapis.com/v1/userinfo", {
    signal,
    headers: { authorization: `Bearer ${access_token}` },
  });
  if (!info.ok) throw new Error(`Google profile request failed (${info.status}).`);
  const p = Profile.parse(await info.json());
  return { sub: p.sub, email: p.email, emailVerified: p.email_verified, name: p.name };
}
