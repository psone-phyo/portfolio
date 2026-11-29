"use client";

import { useActionState } from "react";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { FieldError, FormMessage, SubmitButton } from "@/components/dash/form-bits";
import { FileUpload } from "@/components/dash/file-upload";
import { RichEditor } from "@/components/dash/rich-editor";
import type { Post } from "@/db/schema";
import { savePost } from "./actions";

export function PostForm({ post, tagNames }: { post: Post | null; tagNames: string[] }) {
  const [state, action] = useActionState(savePost, {});
  // <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm"
  const publishedAtValue = post?.publishedAt?.toISOString().slice(0, 16) ?? "";

  return (
    <form action={action} className="max-w-3xl space-y-5">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Title" htmlFor="title">
          <Input id="title" name="title" defaultValue={post?.title} required maxLength={200} />
          <FieldError state={state} name="title" />
        </Field>
        <Field label="Slug" htmlFor="slug" hint="Leave empty to generate from the title.">
          <Input id="slug" name="slug" defaultValue={post?.slug} maxLength={80} />
          <FieldError state={state} name="slug" />
        </Field>
      </div>

      <Field label="Excerpt" htmlFor="excerpt" hint="Short teaser for the blog list and search/social previews.">
        <Textarea id="excerpt" name="excerpt" rows={3} defaultValue={post?.excerpt} maxLength={400} />
      </Field>

      <Field label="Tags" htmlFor="tags" hint="Comma separated: nextjs, postgres, learning">
        <Input id="tags" name="tags" defaultValue={tagNames.join(", ")} />
        <FieldError state={state} name="tags" />
      </Field>

      <FileUpload name="coverImage" folder="covers" label="Cover image" defaultValue={post?.coverImage} />

      <div>
        <p className="mb-1.5 text-sm font-medium">Content</p>
        <RichEditor name="content" defaultValue={post?.content} placeholder="Write your post…" />
      </div>

      <div className="flex flex-wrap items-end gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={post?.published} className="size-4 accent-[var(--accent)]" />
          Published
        </label>
        <Field label="Publish date (UTC)" htmlFor="publishedAt" hint="Optional. A future date schedules the post.">
          <Input id="publishedAt" name="publishedAt" type="datetime-local" defaultValue={publishedAtValue} />
          <FieldError state={state} name="publishedAt" />
        </Field>
      </div>

      <FormMessage state={state} />
      <SubmitButton>{post ? "Save changes" : "Create post"}</SubmitButton>
    </form>
  );
}
