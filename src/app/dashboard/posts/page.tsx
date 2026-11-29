import type { Metadata } from "next";
import Link from "next/link";
import { desc, getTableColumns, sql } from "drizzle-orm";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { Badge, Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmButton } from "@/components/dash/form-bits";
import { PageHeader } from "@/components/dash/form-bits-server";
import { cn, formatDate } from "@/lib/utils";
import { deletePost, togglePost } from "./actions";

export const metadata: Metadata = { title: "Blog posts" };

export default async function PostsAdminPage() {
  await requireAdmin();
  // The database decides "scheduled" (a published post dated in the future).
  const rows = await db
    .select({ ...getTableColumns(posts), scheduled: sql<boolean>`${posts.published} and ${posts.publishedAt} > now()` })
    .from(posts)
    .orderBy(desc(posts.createdAt));

  return (
    <>
      <PageHeader title="Blog posts" action={{ href: "/dashboard/posts/new", label: "New post" }} />
      <ul className="space-y-3">
        {rows.map((p) => {
          const scheduled = p.scheduled;
          return (
            <li key={p.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <Badge className={cn(!p.published && "border-border bg-transparent text-muted")}>
                      {scheduled ? "Scheduled" : p.published ? "Published" : "Draft"}
                    </Badge>
                    {p.publishedAt ? formatDate(p.publishedAt) : "Not published"} · {p.readingMinutes} min
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <form action={togglePost}>
                    <input type="hidden" name="id" value={p.id} />
                    <Button type="submit" variant="ghost" size="sm" aria-label={p.published ? "Unpublish" : "Publish"}>
                      {p.published ? <Eye size={14} /> : <EyeOff size={14} />}
                    </Button>
                  </form>
                  <Link href={`/dashboard/posts/${p.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })} aria-label={`Edit ${p.title}`}>
                    <Pencil size={14} />
                  </Link>
                  <form action={deletePost}>
                    <input type="hidden" name="id" value={p.id} />
                    <ConfirmButton variant="ghost" size="sm" message={`Delete “${p.title}”?`} aria-label={`Delete ${p.title}`}>
                      <Trash2 size={14} />
                    </ConfirmButton>
                  </form>
                </div>
              </Card>
            </li>
          );
        })}
        {rows.length === 0 ? <p className="text-muted">No posts yet.</p> : null}
      </ul>
    </>
  );
}
