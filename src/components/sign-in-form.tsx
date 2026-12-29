"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { signInAction, type SignInState } from "@/modules/accounts/actions";

type Props = { next: string; email: boolean; google: boolean; problem?: "google" | "suspended" };

export function SignInForm({ next, email, google, problem }: Props) {
  const t = useTranslations("signIn");
  const start: SignInState = { step: "email", email: "" };
  const [state, action, pending] = useActionState(signInAction, start);
  const error = state.error ?? (state.step === "email" && !state.email ? problem : undefined);
  const message = error && <p id="problem" role="alert" className="error">{t(`errors.${error}`)}</p>;
  const invalid = { "aria-invalid": !!error, "aria-describedby": error ? "problem" : undefined };

  if (state.step === "code") {
    return (
      <form action={action} key={`code-${state.sentAt}`}>
        <h1 className="h-page">{t("codeTitle")}</h1>
        <p className="mt-3 text-muted [overflow-wrap:anywhere]" role="status">{t("codeIntro", { email: state.email })}</p>
        <input type="hidden" name="email" value={state.email} />
        <input type="hidden" name="next" value={next} />
        <div className="field mt-7">
          <label htmlFor="code">{t("code")}</label>
          <input id="code" name="code" className="input text-2xl tracking-[.3em]" inputMode="numeric" autoComplete="one-time-code" maxLength={7} autoFocus {...invalid} />
          {message}
        </div>
        <button name="intent" value="verify" className="btn btn-main mt-5 w-full" disabled={pending}>{pending ? t("checking") : t("verify")}</button>
        <div className="mt-3 flex flex-wrap justify-between gap-x-6">
          <button name="intent" value="send" className="link min-h-11" disabled={pending}>{t("resend")}</button>
          <button name="intent" value="change" className="link min-h-11" disabled={pending}>{t("change")}</button>
        </div>
      </form>
    );
  }
  return (
    <div>
      <h1 className="h-page">{t("title")}</h1>
      <p className="mt-3 text-muted">{email ? t("intro") : t("unavailable")}</p>
      {email && (
        <form action={action} className="mt-7" noValidate>
          <div className="field">
            <label htmlFor="email">{t("email")}</label>
            <input id="email" name="email" type="email" className="input" autoComplete="email" defaultValue={state.email} {...invalid} />
            {message}
          </div>
          <button name="intent" value="send" className="btn btn-main mt-5 w-full" disabled={pending}>{pending ? t("sending") : t("send")}</button>
        </form>
      )}
      {!email && message}
      {google && (
        <>
          {email && <p className="my-4 text-center text-muted">{t("or")}</p>}
          {/* A full page load: this route redirects to Google. */}
          <a href={`/auth/google?next=${encodeURIComponent(next)}`} className="btn btn-line mt-4 w-full">{t("google")}</a>
        </>
      )}
    </div>
  );
}
