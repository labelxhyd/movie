"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { userStatusAction } from "@/modules/accounts/actions";

export function StatusForm({ userId, status }: { userId: string; status: "active" | "suspended" }) {
  const t = useTranslations("admin");
  const [state, action, pending] = useActionState(userStatusAction, {});
  const label = t(status === "active" ? "pause" : "reopen");
  const id = `reason-${userId}`;
  return (
    <details>
      <summary className="link inline-flex min-h-11 items-center">{label}</summary>
      <form action={action} className="grid gap-3 pb-2">
        <input type="hidden" name="userId" value={userId} />
        <input type="hidden" name="status" value={status === "active" ? "suspended" : "active"} />
        <div className="field">
          <label htmlFor={id}>{t("reason")}</label>
          <input id={id} name="reason" className="input" maxLength={500} aria-describedby={`${id}-hint`} aria-invalid={!!state.error} />
          <p id={`${id}-hint`} className="text-muted">{t("reasonHint")}</p>
          {state.error && <p role="alert" className="error">{t(`errors.${state.error}`)}</p>}
        </div>
        <button className="btn btn-line btn-small justify-self-start" disabled={pending}>{label}</button>
      </form>
    </details>
  );
}
