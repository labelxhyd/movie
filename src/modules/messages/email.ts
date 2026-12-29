import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { env } from "@/lib/env";

export const emailReady = () => !!env.smtp || !env.isProduction;

type Message = { to: string; subject: string; text: string };

/** Without SMTP settings, development writes emails to .dev-mail. The live site refuses. */
export async function sendEmail(message: Message) {
  const smtp = env.smtp;
  if (!smtp) {
    if (env.isProduction) throw new Error("Email is not set up.");
    const folder = path.join(process.cwd(), ".dev-mail");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, `${encodeURIComponent(message.to)}.json`), JSON.stringify(message));
    return;
  }
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    requireTLS: smtp.port !== 465,
    auth: { user: smtp.user, pass: smtp.pass },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transport.sendMail({ from: smtp.from, ...message });
}
