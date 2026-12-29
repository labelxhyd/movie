import type { Role } from "@/db/schema";

/** One place that says who may do what. Later stages add lines here. */
const RULES = {
  "film.area": ["film"],
  "owner.area": ["owner"],
  "admin.area": ["admin"],
  "admin.users": ["admin"],
  "admin.places": ["admin"],
} satisfies Record<string, Role[]>;

export type Permission = keyof typeof RULES;

export function can(user: { roles: Role[] } | null | undefined, permission: Permission): boolean {
  return !!user && (RULES[permission] as Role[]).some((role) => user.roles.includes(role));
}
