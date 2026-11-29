"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { FieldError, FormMessage, SubmitButton } from "@/components/dash/form-bits";
import { FileUpload } from "@/components/dash/file-upload";
import type { Profile, SocialLink } from "@/db/schema";
import { saveProfile } from "./actions";

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, action] = useActionState(saveProfile, {});
  const [links, setLinks] = useState<SocialLink[]>(profile?.socialLinks ?? []);

  const update = (i: number, patch: Partial<SocialLink>) =>
    setLinks((all) => all.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  return (
    <form action={action} className="max-w-2xl space-y-5">
      <Field label="Name" htmlFor="name">
        <Input id="name" name="name" defaultValue={profile?.name} required maxLength={100} />
        <FieldError state={state} name="name" />
      </Field>
      <Field label="Headline" htmlFor="headline" hint="One line under your name, e.g. “Full-stack developer building…”">
        <Input id="headline" name="headline" defaultValue={profile?.headline} maxLength={200} />
      </Field>
      <Field label="Short description" htmlFor="bio" hint="Shown on Home and About.">
        <Textarea id="bio" name="bio" rows={5} defaultValue={profile?.bio} maxLength={3000} />
      </Field>
      <Field label="Location" htmlFor="location">
        <Input id="location" name="location" defaultValue={profile?.location} maxLength={100} />
      </Field>

      <FileUpload name="avatarUrl" folder="avatars" label="Avatar" defaultValue={profile?.avatarUrl} />
      <FileUpload name="resumeUrl" folder="resume" label="Resume (PDF)" defaultValue={profile?.resumeUrl} />

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Social links</legend>
        <input type="hidden" name="socialLinks" value={JSON.stringify(links.filter((l) => l.label && l.url))} />
        <div className="space-y-2">
          {links.map((l, i) => (
            <div key={i} className="flex gap-2">
              <Input aria-label="Label" placeholder="GitHub" value={l.label} onChange={(e) => update(i, { label: e.target.value })} className="w-32" />
              <Input aria-label="URL" placeholder="https://github.com/you" value={l.url} onChange={(e) => update(i, { url: e.target.value })} />
              <Button type="button" variant="ghost" size="sm" onClick={() => setLinks((all) => all.filter((_, idx) => idx !== i))} aria-label="Remove link">
                <Trash2 size={14} />
              </Button>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => setLinks((all) => [...all, { label: "", url: "" }])}>
          <Plus size={14} /> Add link
        </Button>
        <FieldError state={state} name="socialLinks" />
      </fieldset>

      <FormMessage state={state} />
      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}
