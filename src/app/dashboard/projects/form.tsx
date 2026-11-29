"use client";

import { useActionState } from "react";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { FieldError, FormMessage, SubmitButton } from "@/components/dash/form-bits";
import { FileUpload, GalleryUpload } from "@/components/dash/file-upload";
import { RichEditor } from "@/components/dash/rich-editor";
import type { Project } from "@/db/schema";
import { saveProject } from "./actions";

export function ProjectForm({ project }: { project: Project | null }) {
  const [state, action] = useActionState(saveProject, {});

  return (
    <form action={action} className="max-w-3xl space-y-5">
      {project ? <input type="hidden" name="id" value={project.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Title" htmlFor="title">
          <Input id="title" name="title" defaultValue={project?.title} required maxLength={150} />
          <FieldError state={state} name="title" />
        </Field>
        <Field label="Slug" htmlFor="slug" hint="Used in the URL. Leave empty to generate from the title.">
          <Input id="slug" name="slug" defaultValue={project?.slug} maxLength={80} />
          <FieldError state={state} name="slug" />
        </Field>
      </div>

      <Field label="Summary" htmlFor="summary" hint="One or two sentences, shown on cards and in link previews.">
        <Textarea id="summary" name="summary" rows={3} defaultValue={project?.summary} maxLength={400} />
        <FieldError state={state} name="summary" />
      </Field>

      <Field label="Tech stack" htmlFor="techStack" hint="Comma separated: Next.js, TypeScript, Postgres">
        <Input id="techStack" name="techStack" defaultValue={project?.techStack.join(", ")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Live URL" htmlFor="liveUrl">
          <Input id="liveUrl" name="liveUrl" type="url" placeholder="https://" defaultValue={project?.liveUrl ?? ""} />
          <FieldError state={state} name="liveUrl" />
        </Field>
        <Field label="Repository URL" htmlFor="repoUrl">
          <Input id="repoUrl" name="repoUrl" type="url" placeholder="https://github.com/…" defaultValue={project?.repoUrl ?? ""} />
          <FieldError state={state} name="repoUrl" />
        </Field>
      </div>

      <FileUpload name="coverImage" folder="covers" label="Cover image" defaultValue={project?.coverImage} />
      <GalleryUpload name="gallery" defaultValue={project?.gallery} />

      <div>
        <p className="mb-1.5 text-sm font-medium">Write-up</p>
        <RichEditor name="content" defaultValue={project?.content} placeholder="Describe the problem, your approach and what you learned…" />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={project?.published} className="size-4 accent-[var(--accent)]" />
          Published
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked={project?.featured} className="size-4 accent-[var(--accent)]" />
          Featured on Home
        </label>
      </div>

      <FormMessage state={state} />
      <SubmitButton>{project ? "Save changes" : "Create project"}</SubmitButton>
    </form>
  );
}
