import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import type { z } from "zod";
import { requireEnv } from "@/lib/env";
import { oneLine } from "@/lib/html";
import { clientAddress, createRateLimiter } from "@/lib/rateLimit";

const INBOX = "info@zaytoon.site";
const MAX_BODY_BYTES = 20_000;

// Shared by all public forms: five messages per ten minutes per visitor.
const isAllowed = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

type FormMail = { subject: string; text: string; html: string; replyTo: string };

const fail = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status });

async function send(mail: FormMail) {
  const port = Number(process.env.SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: requireEnv("SMTP_HOST"),
    port,
    secure: port === 465,
    auth: { user: requireEnv("SMTP_USER"), pass: requireEnv("SMTP_PASS") },
    connectionTimeout: 10_000,
  });

  await transporter.sendMail({
    ...mail,
    subject: oneLine(mail.subject),
    from: process.env.SMTP_FROM_EMAIL || INBOX,
    to: process.env.CONTACT_EMAIL || INBOX,
  });
}

/** Builds the POST handler of a public form: limit, validate, then mail it to the team. */
export function formMailHandler<Schema extends z.ZodType>(
  schema: Schema,
  toMail: (data: z.output<Schema>) => FormMail,
) {
  return async function POST(req: Request) {
    if (!isAllowed(clientAddress(req.headers))) {
      return fail("Too many messages. Please try again later.", 429);
    }

    const body = await req.text();
    if (body.length > MAX_BODY_BYTES) return fail("Message is too long.", 413);

    let input: unknown;
    try {
      input = JSON.parse(body);
    } catch {
      return fail("Invalid request.", 400);
    }

    const parsed = schema.safeParse(input);
    if (!parsed.success) return fail("Please check the form and try again.", 400);

    try {
      await send(toMail(parsed.data));
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("Form mail failed:", error);
      return fail("Failed to send. Please try again later.", 500);
    }
  };
}
