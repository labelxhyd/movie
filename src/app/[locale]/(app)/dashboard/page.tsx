import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireUser } from "@/modules/accounts/current-user";
import { can } from "@/modules/accounts/permissions";

/** Sends each person to the area they use. */
export default async function Dashboard() {
  const user = await requireUser("/dashboard");
  const href = can(user, "film.area") ? "/film" : can(user, "owner.area") ? "/owner" : "/admin/users";
  return redirect({ href, locale: await getLocale() });
}
