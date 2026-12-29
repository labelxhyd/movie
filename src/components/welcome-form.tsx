"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { APP_NAME } from "@/lib/config";
import { welcomeAction, type FormState } from "@/modules/accounts/actions";
import { ProfessionField } from "./profession-field";

export function WelcomeForm({ name, next, roleNeeded }: { name: string; next: string; roleNeeded: boolean }) {
  const t = useTranslations("welcome");
  const [state, setState] = useState<FormState>({});
  const [pending, start] = useTransition();
  const [film, setFilm] = useState(false);
  const problem = (key: "name" | "role" | "terms") =>
    state.error === key && <p role="alert" className="error">{t(`errors.${key}`)}</p>;
  const choice = "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-[#7f8c88] px-4 py-3 has-checked:border-green has-checked:bg-tint";
  // Submitting this way keeps what the person typed when something needs fixing.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    start(async () => setState((await welcomeAction({}, data)) ?? {}));
  };
  return (
    <form onSubmit={submit} className="mx-auto grid max-w-xl gap-7" noValidate>
      <h1 className="h-page">{t("title")}</h1>
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label htmlFor="name">{t("name")}</label>
        <input id="name" name="name" className="input" autoComplete="name" maxLength={100} defaultValue={name} aria-invalid={state.error === "name"} />
        {problem("name")}
      </div>
      {roleNeeded && (
        <fieldset className="grid gap-3">
          <legend className="font-medium">{t("roleTitle", { app: APP_NAME })}</legend>
          <p className="text-muted">{t("roleHint")}</p>
          <label className={choice}><input type="checkbox" name="film" className="size-5 accent-green" checked={film} onChange={(e) => setFilm(e.target.checked)} />{t("film")}</label>
          <label className={choice}><input type="checkbox" name="owner" className="size-5 accent-green" />{t("owner")}</label>
          {problem("role")}
        </fieldset>
      )}
      {film && <ProfessionField error={state.error === "profession"} />}
      <div>
        <div className="flex items-start gap-3">
          <input id="terms" type="checkbox" name="terms" className="mt-1 size-5 shrink-0 accent-green" />
          <label htmlFor="terms">
            {t.rich("terms", {
              terms: (text) => <Link className="link" href="/terms" target="_blank">{text}</Link>,
              privacy: (text) => <Link className="link" href="/privacy" target="_blank">{text}</Link>,
            })}
          </label>
        </div>
        {problem("terms")}
      </div>
      <button className="btn btn-main" disabled={pending}>{pending ? t("saving") : t("save")}</button>
    </form>
  );
}
