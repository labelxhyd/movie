import { afterAll, inject } from "vitest";
import { connect } from "@/db";

process.env.AUTH_SECRET = "test-secret-test-secret-test-secret-1234";
process.env.ADMIN_EMAILS = "boss@example.com";
const { db, pool } = connect(inject("dbUri"), 10);
afterAll(() => pool.end());
export { db };
export const newEmail = () => `p-${crypto.randomUUID()}@example.com`;
