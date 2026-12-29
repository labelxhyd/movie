import {
  datetime,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  varchar,
} from "drizzle-orm/mysql-core";

const id = () =>
  varchar("id", { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const when = (name: string) => datetime(name, { mode: "date", fsp: 3 });

export const ROLES = ["film", "owner", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const users = mysqlTable("users", {
  id: id(),
  email: varchar("email", { length: 254 }).unique(),
  emailVerifiedAt: when("email_verified_at"),
  phone: varchar("phone", { length: 20 }).unique(),
  googleSub: varchar("google_sub", { length: 64 }).unique(),
  name: varchar("name", { length: 100 }),
  profession: varchar("profession", { length: 40 }),
  locale: varchar("locale", { length: 8 }).notNull().default("en"),
  status: mysqlEnum("status", ["active", "suspended"]).notNull().default("active"),
  termsAcceptedAt: when("terms_accepted_at"),
  invitedBy: varchar("invited_by", { length: 36 }),
  createdAt: when("created_at").notNull(),
});

export const userRoles = mysqlTable(
  "user_roles",
  {
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: mysqlEnum("role", ROLES).notNull(),
    createdAt: when("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] })],
);

/** Only a hash of the session token is stored, so a database leak does not sign anyone in. */
export const sessions = mysqlTable(
  "sessions",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: when("expires_at").notNull(),
    createdAt: when("created_at").notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const loginCodes = mysqlTable(
  "login_codes",
  {
    id: id(),
    email: varchar("email", { length: 254 }).notNull(),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    ip: varchar("ip", { length: 45 }).notNull(),
    attempts: int("attempts").notNull().default(0),
    expiresAt: when("expires_at").notNull(),
    usedAt: when("used_at"),
    createdAt: when("created_at").notNull(),
  },
  (t) => [
    index("login_codes_email_idx").on(t.email, t.createdAt),
    index("login_codes_ip_idx").on(t.ip, t.createdAt),
  ],
);

/** Lines are only ever added. Nothing in the app edits or deletes them. */
export const auditLog = mysqlTable(
  "audit_log",
  {
    id: id(),
    actorId: varchar("actor_id", { length: 36 }).notNull(),
    action: varchar("action", { length: 60 }).notNull(),
    entity: varchar("entity", { length: 40 }).notNull(),
    entityId: varchar("entity_id", { length: 80 }).notNull(),
    reason: varchar("reason", { length: 500 }),
    details: json("details"),
    createdAt: when("created_at").notNull(),
  },
  (t) => [index("audit_entity_idx").on(t.entity, t.entityId)],
);

/** Places an admin has taken off the site, for example because the owner asked. */
export const hiddenPlaces = mysqlTable("hidden_places", {
  placeId: varchar("place_id", { length: 80 }).primaryKey(),
  hiddenBy: varchar("hidden_by", { length: 36 }).notNull(),
  createdAt: when("created_at").notNull(),
});
