export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const uri = process.env.DATABASE_URL?.trim();
  if (!uri) {
    console.warn("DATABASE_URL is not set. Public pages work, sign-in does not.");
    return;
  }
  const { runMigrations } = await import("./db/migrate");
  try {
    await runMigrations(uri);
    console.log("Database is up to date.");
  } catch (error) {
    console.error("Database update failed:", error instanceof Error ? error.message : error);
  }
}
