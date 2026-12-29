import { useTranslations } from "next-intl";
import { PROFESSIONS } from "@/modules/accounts/professions";

export function ProfessionField({ error }: { error: boolean }) {
  const t = useTranslations("welcome");
  const p = useTranslations("professions");
  return (
    <div className="field">
      <label htmlFor="profession">{t("profession")}</label>
      <select id="profession" name="profession" className="input" defaultValue="" aria-invalid={error}>
        <option value="">{t("choose")}</option>
        {PROFESSIONS.map((key) => <option key={key} value={key}>{p(key)}</option>)}
      </select>
      {error && <p role="alert" className="error">{t("errors.profession")}</p>}
    </div>
  );
}
