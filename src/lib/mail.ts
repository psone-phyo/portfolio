import "server-only";
import nodemailer from "nodemailer";

/**
 * Send the site owner a notification through SMTP (Brevo).
 * Returns false instead of throwing when email isn't configured or fails, so a
 * mail outage never makes the visitor's message disappear: it is already saved
 * in the database before we get here.
 */
export async function sendContactNotification(msg: {
  name: string;
  email: string;
  body: string;
}): Promise<boolean> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, CONTACT_TO_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MAIL_FROM || !CONTACT_TO_EMAIL) {
    console.warn("[mail] SMTP is not configured; skipping email notification.");
    return false;
  }

  const port = Number(SMTP_PORT ?? 587);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // 465 = TLS from the start; 587 upgrades with STARTTLS
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  try {
    await transport.sendMail({
      from: MAIL_FROM,
      to: CONTACT_TO_EMAIL,
      replyTo: { name: msg.name, address: msg.email }, // hit "Reply" to answer the visitor
      subject: `New portfolio message from ${msg.name.replace(/[\r\n]+/g, " ")}`,
      // Plain text only: nothing the visitor typed is ever interpreted as HTML.
      text: `From: ${msg.name} <${msg.email}>\n\n${msg.body}`,
    });
    return true;
  } catch (error) {
    console.error("[mail] failed to send:", error);
    return false;
  }
}
