import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { StatusForm } from "@/components/status-form";
import { getDb } from "@/db";
import { listUsers } from "@/modules/accounts/admin";
import { requireUser } from "@/modules/accounts/current-user";

const LIMIT = 50;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("admin"))("title") };
}

export default async function Users({ searchParams }: PageProps<"/[locale]/admin/users">) {
  const admin = await requireUser("/admin/users", "admin.users");
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.slice(0, 100) : "";
  const people = await listUsers(getDb(), admin, query, LIMIT);
  const t = await getTranslations("admin");
  const format = await getFormatter();
  return (
    <>
      <h1 className="h-page">{t("title")}</h1>
      <form className="mt-6 flex flex-wrap items-end gap-3" role="search">
        <div className="field min-w-0 flex-1 basis-60 sm:max-w-md">
          <label htmlFor="q">{t("search")}</label>
          <input id="q" name="q" type="search" className="input" defaultValue={query} />
        </div>
        <button className="btn btn-main">{t("searchButton")}</button>
      </form>
      {!people.length && <p className="mt-8">{t("none")}</p>}
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {people.map((p) => (
          <li key={p.id} className="grid gap-x-8 gap-y-2 py-5 md:grid-cols-[1.6fr_1fr_1.2fr] md:items-start">
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <p className="font-semibold">{p.name ?? t("noName")}</p>
              <p className="text-muted">{p.email}</p>
            </div>
            <div className="text-sm">
              <p>{p.roles.length ? p.roles.map((r) => t(`roles.${r}`)).join(", ") : t("roles.none")}</p>
              <p className="text-muted">{t("joined", { date: format.dateTime(p.createdAt, { dateStyle: "medium" }) })}</p>
            </div>
            <div className="text-sm">
              <p className={p.status === "suspended" ? "font-semibold text-danger" : "text-green"}>{t(`status.${p.status}`)}</p>
              {!p.roles.includes("admin") && <StatusForm key={p.status} userId={p.id} status={p.status} />}
            </div>
          </li>
        ))}
      </ul>
      {people.length === LIMIT && <p className="mt-4 text-muted">{t("limit", { count: LIMIT })}</p>}
    </>
  );
}
