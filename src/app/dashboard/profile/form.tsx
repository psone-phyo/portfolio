"use client";

import { useActionState } from "react";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { FieldError, FormMessage, SubmitButton } from "@/components/dash/form-bits";
import { FileUpload } from "@/components/dash/file-upload";
import type { Profile } from "@/db/schema";
import { saveProfile } from "./actions";

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, action] = useActionState(saveProfile, {});

  return (
    <form action={action} className="max-w-2xl space-y-5">
      <Field label="Name" htmlFor="name">
        <Input id="name" name="name" defaultValue={profile?.name} required maxLength={100} />
        <FieldError state={state} name="name" />
      </Field>
      <Field label="Headline" htmlFor="headline" hint="The first line next to your name on Home. Say what you do, e.g. “Full-stack developer building…”">
        <Input id="headline" name="headline" defaultValue={profile?.headline} maxLength={200} />
      </Field>
      <Field
        label="Short description"
        htmlFor="bio"
        hint="Shown on About. Leave an empty line between paragraphs. The last paragraph is also at the top of Home, so use it for what you are looking for and when you can start."
      >
        <Textarea id="bio" name="bio" rows={10} defaultValue={profile?.bio} maxLength={3000} />
      </Field>
      <Field label="Location" htmlFor="location" hint="While it says Singapore, Home also shows the current time there.">
        <Input id="location" name="location" defaultValue={profile?.location} maxLength={100} />
      </Field>

      <FileUpload name="avatarUrl" folder="avatars" label="Portrait (shown at the top of Home and on About)" defaultValue={profile?.avatarUrl} />
      <FileUpload name="resumeUrl" folder="resume" label="Resume (PDF)" defaultValue={profile?.resumeUrl} />

      <FormMessage state={state} />
      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}
