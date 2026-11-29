import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/dash/form-bits";
import { PageHeader } from "@/components/dash/form-bits-server";
import { cn, formatDate } from "@/lib/utils";
import { deleteMessage, toggleRead } from "./actions";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireAdmin();
  const rows = await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200);

  return (
    <>
      <PageHeader title="Messages" description="Sent from the contact form." />
      <ul className="space-y-3">
        {rows.map((m) => (
          <li key={m.id}>
            <Card className={cn(!m.isRead && "border-accent/60")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {m.name}{" "}
                    <a href={`mailto:${m.email}`} className="font-normal text-accent-glow hover:underline">
                      {m.email}
                    </a>
                  </p>
                  <p className="font-mono text-xs text-muted">{formatDate(m.createdAt)}</p>
                </div>
                <div className="flex gap-1">
                  <form action={toggleRead}>
                    <input type="hidden" name="id" value={m.id} />
                    <Button type="submit" variant="ghost" size="sm" aria-label={m.isRead ? "Mark as unread" : "Mark as read"}>
                      {m.isRead ? <MailOpen size={14} /> : <Mail size={14} />}
                    </Button>
                  </form>
                  <form action={deleteMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <ConfirmButton variant="ghost" size="sm" aria-label="Delete message">
                      <Trash2 size={14} />
                    </ConfirmButton>
                  </form>
                </div>
              </div>
              {/* Rendered as plain text by React (escaped), never as HTML */}
              <p className="mt-3 whitespace-pre-wrap text-sm">{m.body}</p>
            </Card>
          </li>
        ))}
        {rows.length === 0 ? <p className="text-muted">No messages yet.</p> : null}
      </ul>
    </>
  );
}
