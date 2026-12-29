const read = (key: string) => process.env[key]?.trim() || undefined;

export const env = {
  get databaseUrl() {
    return read("DATABASE_URL");
  },
  get authSecret() {
    const secret = read("AUTH_SECRET");
    if (!secret || secret.length < 32) {
      throw new Error("AUTH_SECRET must be set to at least 32 characters.");
    }
    return secret;
  },
  /** Public address of the site, without a trailing slash. */
  get appUrl() {
    return (read("APP_URL") ?? "http://localhost:3510").replace(/\/+$/, "");
  },
  get adminEmails() {
    return (read("ADMIN_EMAILS") ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
  },
  get smtp() {
    const host = read("SMTP_HOST");
    const user = read("SMTP_USER");
    const pass = read("SMTP_PASS");
    if (!host || !user || !pass) return undefined;
    return {
      host,
      port: Number(read("SMTP_PORT") ?? 465),
      user,
      pass,
      from: read("MAIL_FROM") ?? user,
    };
  },
  get google() {
    const clientId = read("GOOGLE_CLIENT_ID");
    const clientSecret = read("GOOGLE_CLIENT_SECRET");
    return clientId && clientSecret ? { clientId, clientSecret } : undefined;
  },
  /** Without a key the search still works, using the word list alone. */
  get anthropicKey() {
    return read("ANTHROPIC_API_KEY");
  },
  get aiModel() {
    return read("AI_MODEL") ?? "claude-opus-5-6";
  },
  /** Scenes the AI may read per day, for the whole site. */
  get aiDailyLimit() {
    const limit = Number(read("AI_DAILY_LIMIT") ?? 500);
    return Number.isFinite(limit) && limit >= 0 ? limit : 500;
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
};
