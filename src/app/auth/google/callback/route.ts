import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { env } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { startSession } from "@/modules/accounts/current-user";
import { finishGoogle } from "@/modules/accounts/google";
import { signInByGoogle } from "@/modules/accounts/users";

const Saved = z.object({ state: z.string().min(10), verifier: z.string(), next: z.string() });

export async function GET(request: NextRequest) {
  const problem = (kind: string) => NextResponse.redirect(`${env.appUrl}/sign-in?problem=${kind}`);
  const jar = await cookies();
  const raw = jar.get("google")?.value;
  jar.delete({ name: "google", path: "/auth/google" });
  try {
    const saved = Saved.parse(JSON.parse(raw ?? "null"));
    const query = request.nextUrl.searchParams;
    const code = query.get("code");
    if (!code || query.get("state") !== saved.state) return problem("google");
    const user = await signInByGoogle(getDb(), await finishGoogle(code, saved.verifier));
    if (!user) return problem("google");
    if (user.status !== "active") return problem("suspended");
    await startSession(user.id);
    return NextResponse.redirect(`${env.appUrl}${safeNext(saved.next)}`);
  } catch (error) {
    console.error("Google sign-in failed:", error instanceof Error ? error.message : error);
    return problem("google");
  }
}
