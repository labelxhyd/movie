import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { startGoogle } from "@/modules/accounts/google";

export async function GET(request: NextRequest) {
  const start = startGoogle();
  if (!start) return NextResponse.redirect(`${env.appUrl}/sign-in?problem=google`);
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  (await cookies()).set("google", JSON.stringify({ state: start.state, verifier: start.verifier, next }), {
    httpOnly: true,
    sameSite: "lax",
    secure: env.appUrl.startsWith("https://"),
    path: "/auth/google",
    maxAge: 600,
  });
  return NextResponse.redirect(start.url);
}
