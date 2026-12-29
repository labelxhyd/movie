"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { addRoleAction, saveNameAction } from "@/modules/accounts/actions";
import { ProfessionField } from "./profession-field";

export function NameForm({ name }: { name: string }) {
  const t = useTranslations("account");
  const w = useTranslations("welcome.errors");
  const [state, action, pending] = useActionState(saveNameAction, {});
  return (
    <form action={action} className="mt-6 grid gap-4">
      <div className="field">
        <label htmlFor="name">{t("name")}</label>
        <input id="name" name="name" className="input" autoComplete="name" maxLength={100} defaultValue={name} aria-invalid={!!state.error} />
        {state.error && <p role="alert" className="error">{w("name")}</p>}
        {state.saved && <p role="status" className="text-green">{t("saved")}</p>}
      </div>
      <button className="btn btn-main justify-self-start" disabled={pending}>{t("save")}</button>
    </form>
  );
}

export function AddRole({ role }: { role: "film" | "owner" }) {
  const t = useTranslations("account");
  const [state, action, pending] = useActionState(addRoleAction, {});
  return (
    <form action={action} className="grid gap-4 bg-tint p-5">
      <input type="hidden" name="role" value={role} />
      {role === "film" && <ProfessionField error={state.error === "profession"} />}
      <button className="btn btn-line justify-self-start" disabled={pending}>{t(role === "film" ? "addFilm" : "addOwner")}</button>
    </form>
  );
}
