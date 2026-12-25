"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { fromZod, str, type ActionState } from "@/lib/action-state";
import { allow, clientIp, hashIp } from "@/lib/rate-limit";
import { sendContactNotification } from "@/lib/mail";
import { CONTACT } from "@/lib/site";

const schema = z.object({
  name: z.string().min(1, "Please enter your name").max(100),
  email: z.email("Please enter a valid email").max(200),
  body: z.string().min(10, "Message is too short").max(5000),
});

export async function sendMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // Honeypot: a hidden field real people never see or fill. Bots fill everything.
  // We pretend it worked so the bot learns nothing.
  if (str(formData, "website") !== "") return { ok: true };

  const typed = { name: str(formData, "name"), email: str(formData, "email"), body: str(formData, "body") };

  // Rate limit: 3 messages per hour per visitor (IP is hashed, never stored).
  const ip = clientIp(await headers());
  if (!allow(`contact:${hashIp(ip)}`, 3, 60 * 60 * 1000)) {
    return { error: `That was a lot of messages in one hour. Please write to ${CONTACT.email} instead.`, typed };
  }

  const parsed = schema.safeParse(typed);
  if (!parsed.success) return { ...fromZod(parsed.error), typed };

  // 1) Save first: the message must never be lost.
  try {
    await db.insert(messages).values(parsed.data);
  } catch (error) {
    // Only the cause: the error itself repeats the visitor's name, email and message.
    console.error("[contact] could not save a message:", error instanceof Error ? error.cause : "unknown error");
    return { error: `Sorry, this could not be sent. Please write to ${CONTACT.email} instead.`, typed };
  }
  // 2) Then notify by email (best effort).
  await sendContactNotification(parsed.data);

  return { ok: true };
}
