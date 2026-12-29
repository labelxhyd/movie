"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { hidePlaceAction } from "@/modules/places/actions";

export function HideForm({ placeId, hidden }: { placeId: string; hidden: boolean }) {
  const t = useTranslations("adminPlaces");
  const [state, action, pending] = useActionState(hidePlaceAction, {});
  const label = t(hidden ? "show" : "hide");
  const id = `reason-${placeId}`;
  return (
    <details>
      <summary className="link inline-flex min-h-11 items-center">{label}</summary>
      <form action={action} className="grid gap-3 pb-2">
        <input type="hidden" name="placeId" value={placeId} />
        <input type="hidden" name="hide" value={hidden ? "no" : "yes"} />
        <div className="field">
          <label htmlFor={id}>{t("reason")}</label>
          <input id={id} name="reason" className="input" maxLength={500} aria-invalid={!!state.error} />
          {state.error && <p role="alert" className="error">{t(`errors.${state.error}`)}</p>}
        </div>
        <button className="btn btn-line btn-small justify-self-start" disabled={pending}>{label}</button>
      </form>
    </details>
  );
}
