import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { Pencil, Trash2 } from "lucide-react";
import { db } from "@/db";
import { experiences } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmButton } from "@/components/dash/form-bits";
import { PageHeader } from "@/components/dash/form-bits-server";
import { formatDate } from "@/lib/utils";
import { deleteExperience } from "./actions";

export const metadata: Metadata = { title: "Experience" };

export default async function ExperiencePage() {
  await requireAdmin();
  const rows = await db.select().from(experiences).orderBy(desc(experiences.isCurrent), desc(experiences.startDate));

  return (
    <>
      <PageHeader
        title="Work experience"
        description="Shown on the About page, newest first."
        action={{ href: "/dashboard/experience/new", label: "Add experience" }}
      />
      <ul className="space-y-3">
        {rows.map((e) => (
          <li key={e.id}>
            <Card className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">
                  {e.role} <span className="text-accent-glow">@ {e.company}</span>
                </p>
                <p className="font-mono text-xs text-muted">
                  {formatDate(e.startDate, false)} – {e.isCurrent || !e.endDate ? "Present" : formatDate(e.endDate, false)}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Link href={`/dashboard/experience/${e.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })} aria-label={`Edit ${e.role}`}>
                  <Pencil size={14} />
                </Link>
                <form action={deleteExperience}>
                  <input type="hidden" name="id" value={e.id} />
                  <ConfirmButton variant="ghost" size="sm" aria-label={`Delete ${e.role}`}>
                    <Trash2 size={14} />
                  </ConfirmButton>
                </form>
              </div>
            </Card>
          </li>
        ))}
        {rows.length === 0 ? <p className="text-muted">No experience added yet.</p> : null}
      </ul>
    </>
  );
}
