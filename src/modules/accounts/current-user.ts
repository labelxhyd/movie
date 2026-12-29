import "server-only";
import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { cache } from "react";
import { getDb } from "@/db";
import { redirect } from "@/i18n/navigation";
import { env } from "@/lib/env";
import { can, type Permission } from "./permissions";
import { createSession, endSession, readSession } from "./sessions";

const COOKIE = "session";

export async function startSession(userId: string) {
  const { token, expiresAt } = await createSession(getDb(), userId);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.appUrl.startsWith("https://"),
    path: "/",
    expires: expiresAt,
  });
}

export async function stopSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await endSession(getDb(), token);
  jar.delete(COOKIE);
}

/** Null for visitors. A database problem throws, so it is never mistaken for "signed out". */
export const currentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? readSession(getDb(), token) : null;
});

/** Every signed-in page starts with this. */
export async function requireUser(next: string, permission?: Permission) {
  const user = await currentUser();
  if (!user) return redirect({ href: { pathname: "/sign-in", query: { next } }, locale: await getLocale() });
  if (!user.termsAcceptedAt || !user.roles.length) {
    return redirect({ href: { pathname: "/welcome", query: { next } }, locale: await getLocale() });
  }
  if (permission && !can(user, permission)) return redirect({ href: "/dashboard", locale: await getLocale() });
  return user;
}
