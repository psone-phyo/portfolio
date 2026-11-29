import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { db } from "@/db";
import { skills } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/dash/form-bits";
import { PageHeader } from "@/components/dash/form-bits-server";
import { AddSkillForm } from "./add-form";
import { deleteSkill, moveSkill } from "./actions";

export const metadata: Metadata = { title: "Skills" };

export default async function SkillsPage() {
  await requireAdmin();
  const rows = await db.select().from(skills).orderBy(asc(skills.category), asc(skills.sortOrder), asc(skills.id));

  const groups = new Map<string, typeof rows>();
  for (const s of rows) groups.set(s.category, [...(groups.get(s.category) ?? []), s]);

  return (
    <>
      <PageHeader title="Skills" description="Languages, frameworks and tools shown on the About page." />
      <AddSkillForm categories={[...groups.keys()]} />

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {[...groups.entries()].map(([category, items]) => (
          <Card key={category}>
            <h2 className="mb-3 font-mono text-sm text-muted">{category}</h2>
            <ul className="space-y-1">
              {items.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 rounded-md px-2 py-1 hover:bg-background">
                  <span>{s.name}</span>
                  <span className="flex gap-1">
                    {(["up", "down"] as const).map((dir) => (
                      <form key={dir} action={moveSkill}>
                        <input type="hidden" name="id" value={s.id} />
                        <input type="hidden" name="dir" value={dir} />
                        <Button type="submit" variant="ghost" size="sm" aria-label={`Move ${s.name} ${dir}`}>
                          {dir === "up" ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                        </Button>
                      </form>
                    ))}
                    <form action={deleteSkill}>
                      <input type="hidden" name="id" value={s.id} />
                      <ConfirmButton variant="ghost" size="sm" message={`Delete “${s.name}”?`} aria-label={`Delete ${s.name}`}>
                        <Trash2 size={14} />
                      </ConfirmButton>
                    </form>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
        {rows.length === 0 ? <p className="text-muted">No skills yet. Add your first one above.</p> : null}
      </div>
    </>
  );
}
