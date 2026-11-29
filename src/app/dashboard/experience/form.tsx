"use client";

import { useActionState, useState } from "react";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { FieldError, FormMessage, SubmitButton } from "@/components/dash/form-bits";
import type { Experience } from "@/db/schema";
import { saveExperience } from "./actions";

export function ExperienceForm({ experience }: { experience: Experience | null }) {
  const [state, action] = useActionState(saveExperience, {});
  const [current, setCurrent] = useState(experience?.isCurrent ?? false);

  return (
    <form action={action} className="max-w-2xl space-y-5">
      {experience ? <input type="hidden" name="id" value={experience.id} /> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Role" htmlFor="role">
          <Input id="role" name="role" defaultValue={experience?.role} required maxLength={120} />
          <FieldError state={state} name="role" />
        </Field>
        <Field label="Company" htmlFor="company">
          <Input id="company" name="company" defaultValue={experience?.company} required maxLength={120} />
          <FieldError state={state} name="company" />
        </Field>
        <Field label="Start date" htmlFor="startDate">
          <Input id="startDate" name="startDate" type="date" defaultValue={experience?.startDate} required />
          <FieldError state={state} name="startDate" />
        </Field>
        <Field label="End date" htmlFor="endDate">
          <Input id="endDate" name="endDate" type="date" defaultValue={experience?.endDate ?? ""} disabled={current} />
          <FieldError state={state} name="endDate" />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isCurrent"
          checked={current}
          onChange={(e) => setCurrent(e.target.checked)}
          className="size-4 accent-[var(--accent)]"
        />
        I currently work here
      </label>
      <Field label="Description" htmlFor="description" hint="Plain text. Line breaks are kept.">
        <Textarea id="description" name="description" rows={6} defaultValue={experience?.description} maxLength={3000} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton>{experience ? "Save changes" : "Add experience"}</SubmitButton>
    </form>
  );
}
