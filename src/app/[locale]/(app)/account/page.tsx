import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AddRole, NameForm } from "@/components/account-forms";
import { APP_NAME } from "@/lib/config";
import { requireUser } from "@/modules/accounts/current-user";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("account"))("title") };
}

export default async function Account() {
  const user = await requireUser("/account");
  const t = await getTranslations("account");
  return (
    <div className="max-w-xl">
      <h1 className="h-page">{t("title")}</h1>
      <p className="mt-6 [overflow-wrap:anywhere]"><span className="font-medium">{t("email")}</span><br />{user.email}</p>
      <NameForm name={user.name ?? ""} />
      <h2 className="mt-12 text-2xl">{t("uses", { app: APP_NAME })}</h2>
      <ul className="mt-4 grid gap-2">
        {(["film", "owner", "admin"] as const).filter((r) => user.roles.includes(r)).map((r) => (
          <li key={r} className="border-l-2 border-mint pl-4">{t(r)}</li>
        ))}
      </ul>
      <div className="mt-6 grid gap-6">
        {!user.roles.includes("film") && <AddRole role="film" />}
        {!user.roles.includes("owner") && <AddRole role="owner" />}
      </div>
    </div>
  );
}
