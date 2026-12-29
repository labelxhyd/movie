"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { z } from "zod";
import { getDb } from "@/db";
import { redirect } from "@/i18n/navigation";
import { APP_NAME } from "@/lib/config";
import { safeNext } from "@/lib/safe-next";
import { emailReady, sendEmail } from "@/modules/messages/email";
import { setUserStatus } from "./admin";
import { cleanEmail, CODE_MINUTES, forgetCode, requestCode, verifyCode } from "./codes";
import { currentUser, startSession, stopSession } from "./current-user";
import { PROFESSIONS } from "./professions";
import { addOwnRole, saveProfile, signInByEmail } from "./users";

export type SignInState = {
  step: "email" | "code";
  email: string;
  error?: "email" | "code" | "wrong" | "expired" | "too_many" | "wait" | "send" | "suspended" | "server";
  sentAt?: number;
};

const Email = z.email().max(254);

export async function signInAction(state: SignInState, form: FormData): Promise<SignInState> {
  const intent = form.get("intent");
  const email = cleanEmail(String(form.get("email") ?? ""));
  if (intent === "change") return { step: "email", email };
  if (!Email.safeParse(email).success) return { step: "email", email, error: "email" };

  if (intent === "send") {
    const again = state.step === "code";
    const fail = (error: SignInState["error"]): SignInState => ({ ...state, step: again ? "code" : "email", email, error });
    if (!emailReady()) return fail("send");
    const forwarded = (await headers()).get("x-forwarded-for")?.split(",")[0].trim();
    let code: string;
    try {
      const result = await requestCode(getDb(), email, (forwarded || "unknown").slice(0, 45));
      if (!result.ok) return fail(result.reason);
      code = result.code;
    } catch (error) {
      console.error("Sign-in code failed:", error instanceof Error ? error.message : error);
      return fail("server");
    }
    try {
      const t = await getTranslations("email");
      await sendEmail({
        to: email,
        subject: t("codeSubject", { app: APP_NAME, code }),
        text: t("codeText", { app: APP_NAME, code, minutes: CODE_MINUTES }),
      });
    } catch (error) {
      console.error("Email failed:", error instanceof Error ? error.message : error);
      await forgetCode(getDb(), email, code);
      return fail("send");
    }
    return { step: "code", email, sentAt: Date.now() };
  }

  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { ...state, step: "code", email, error: "code" };
  try {
    const result = await verifyCode(getDb(), email, code);
    if (!result.ok) return { ...state, step: "code", email, error: result.reason };
    const user = await signInByEmail(getDb(), email);
    if (user.status !== "active") return { step: "email", email, error: "suspended" };
    await startSession(user.id);
  } catch (error) {
    console.error("Sign-in failed:", error instanceof Error ? error.message : error);
    return { ...state, step: "code", email, error: "server" };
  }
  return redirect({ href: safeNext(form.get("next")), locale: await getLocale() });
}

export async function signOutAction() {
  await stopSession();
  redirect({ href: "/", locale: await getLocale() });
}

export type FormState = { error?: "name" | "role" | "terms" | "profession"; saved?: boolean };

const Name = z.string().trim().min(2).max(100);
const ProfessionField = z.enum(PROFESSIONS);

export async function welcomeAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return redirect({ href: "/sign-in", locale: await getLocale() });
  const name = Name.safeParse(form.get("name"));
  if (!name.success) return { error: "name" };
  const film = form.get("film") === "on";
  const owner = form.get("owner") === "on";
  if (!film && !owner && !user.roles.length) return { error: "role" };
  const profession = ProfessionField.safeParse(form.get("profession"));
  if (film && !profession.success) return { error: "profession" };
  if (form.get("terms") !== "on") return { error: "terms" };

  const db = getDb();
  if (film) await addOwnRole(db, user.id, "film", profession.data);
  if (owner) await addOwnRole(db, user.id, "owner");
  await saveProfile(db, user.id, { name: name.data, acceptTerms: true });
  return redirect({ href: safeNext(form.get("next")), locale: await getLocale() });
}

export async function saveNameAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return redirect({ href: "/sign-in", locale: await getLocale() });
  const name = Name.safeParse(form.get("name"));
  if (!name.success) return { error: "name" };
  await saveProfile(getDb(), user.id, { name: name.data });
  revalidatePath("/", "layout");
  return { saved: true };
}

export async function addRoleAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return redirect({ href: "/sign-in", locale: await getLocale() });
  if (form.get("role") === "owner") {
    await addOwnRole(getDb(), user.id, "owner");
    return redirect({ href: "/owner", locale: await getLocale() });
  }
  const profession = ProfessionField.safeParse(form.get("profession"));
  if (!profession.success) return { error: "profession" };
  await addOwnRole(getDb(), user.id, "film", profession.data);
  return redirect({ href: "/film", locale: await getLocale() });
}

export type StatusState = { error?: "not_allowed" | "not_found" | "reason"; saved?: boolean };

export async function userStatusAction(_: StatusState, form: FormData): Promise<StatusState> {
  const user = await currentUser();
  if (!user) return { error: "not_allowed" };
  const status = form.get("status") === "suspended" ? "suspended" : "active";
  const result = await setUserStatus(getDb(), user, String(form.get("userId")), status, String(form.get("reason") ?? ""));
  if (!result.ok) return { error: result.reason };
  revalidatePath("/admin/users");
  return { saved: true };
}
