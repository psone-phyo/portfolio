import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Star, Trash2 } from "lucide-react";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { Badge, Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmButton } from "@/components/dash/form-bits";
import { PageHeader } from "@/components/dash/form-bits-server";
import { cn } from "@/lib/utils";
import { deleteProject, moveProject, toggleProject } from "./actions";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsAdminPage() {
  await requireAdmin();
  const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id));

  return (
    <>
      <PageHeader
        title="Projects"
        description="Order here is the order on the public site. Featured projects also appear on Home."
        action={{ href: "/dashboard/projects/new", label: "New project" }}
      />
      <ul className="space-y-3">
        {rows.map((p) => (
          <li key={p.id}>
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{p.title}</p>
                <p className="mt-1 flex flex-wrap gap-1.5">
                  <Badge className={cn(!p.published && "border-border bg-transparent text-muted")}>{p.published ? "Published" : "Draft"}</Badge>
                  {p.featured ? <Badge>Featured</Badge> : null}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {(["up", "down"] as const).map((dir) => (
                  <form key={dir} action={moveProject}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="dir" value={dir} />
                    <Button type="submit" variant="ghost" size="sm" aria-label={`Move ${p.title} ${dir}`}>
                      {dir === "up" ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                    </Button>
                  </form>
                ))}
                <form action={toggleProject}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="field" value="featured" />
                  <Button type="submit" variant="ghost" size="sm" aria-pressed={p.featured} aria-label={p.featured ? "Remove from featured" : "Feature on Home"}>
                    <Star size={14} className={p.featured ? "fill-accent text-accent" : ""} />
                  </Button>
                </form>
                <form action={toggleProject}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="field" value="published" />
                  <Button type="submit" variant="ghost" size="sm" aria-label={p.published ? "Unpublish" : "Publish"}>
                    {p.published ? <Eye size={14} /> : <EyeOff size={14} />}
                  </Button>
                </form>
                <Link href={`/dashboard/projects/${p.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })} aria-label={`Edit ${p.title}`}>
                  <Pencil size={14} />
                </Link>
                <form action={deleteProject}>
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmButton variant="ghost" size="sm" message={`Delete “${p.title}”?`} aria-label={`Delete ${p.title}`}>
                    <Trash2 size={14} />
                  </ConfirmButton>
                </form>
              </div>
            </Card>
          </li>
        ))}
        {rows.length === 0 ? <p className="text-muted">No projects yet.</p> : null}
      </ul>
    </>
  );
}
