"use client";

import { useActionState, useEffect, useRef } from "react";
import { Field, Input } from "@/components/ui/form-controls";
import { FieldError, FormMessage, SubmitButton } from "@/components/dash/form-bits";
import { addSkill } from "./actions";

export function AddSkillForm({ categories }: { categories: string[] }) {
  const [state, action] = useActionState(addSkill, {});
  const form = useRef<HTMLFormElement>(null);

  // Clear the inputs after a successful save.
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="max-w-xl space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="Skill" htmlFor="skill-name">
          <Input id="skill-name" name="name" placeholder="TypeScript" required maxLength={60} />
          <FieldError state={state} name="name" />
        </Field>
        <Field label="Category" htmlFor="skill-category">
          <Input id="skill-category" name="category" list="skill-categories" placeholder="Languages" required maxLength={40} />
          <datalist id="skill-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <FieldError state={state} name="category" />
        </Field>
        <SubmitButton pendingLabel="Adding…">Add skill</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
