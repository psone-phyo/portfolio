import { Suspense } from "react";
import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { DashNav } from "@/components/dash/nav";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard" },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  // The auth check reads cookies (request data), so it must sit behind Suspense.
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading dashboard…</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ unread }] = await db
    .select({ unread: count() })
    .from(messages)
    .where(eq(messages.isRead, false));

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <DashNav unread={unread} />
      <main className="min-w-0 flex-1 p-5 md:p-8">{children}</main>
    </div>
  );
}
