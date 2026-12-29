"use client";

import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { findAction } from "@/modules/search/actions";

function Send() {
  const t = useTranslations("search");
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-main shrink-0" disabled={pending} aria-live="polite">
      {pending ? t("reading") : t("find")}
    </button>
  );
}

export function SceneForm({ scene = "", town, max = 500 }: { scene?: string; town?: string; max?: number }) {
  const t = useTranslations("search");
  return (
    <form action={findAction} className="grid gap-3">
      <label htmlFor="scene" className="font-medium">{t("label")}</label>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <textarea
          id="scene"
          name="scene"
          key={scene}
          defaultValue={scene}
          maxLength={max}
          rows={2}
          required
          placeholder={t("placeholder")}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          className="input field-sizing-content max-h-60 min-h-20 resize-none text-ink placeholder:text-muted"
        />
        {town && <input type="hidden" name="town" value={town} />}
        <Send />
      </div>
    </form>
  );
}
