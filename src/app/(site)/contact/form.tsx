"use client";

import { useActionState } from "react";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { FieldError, SubmitButton } from "@/components/dash/form-bits";
import { sendMessage } from "./actions";

export function ContactForm() {
  const [state, action] = useActionState(sendMessage, {});

  if (state.ok) {
    return (
      <p role="status" className="rounded-md border border-green-500/40 bg-green-500/10 p-4 text-green-300">
        Thanks! Your message was sent. I will get back to you soon.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-5">
      {/* Honeypot: hidden from people and screen readers, tempting to bots. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <Field label="Name" htmlFor="name">
        <Input id="name" name="name" autoComplete="name" required maxLength={100} />
        <FieldError state={state} name="name" />
      </Field>
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required maxLength={200} />
        <FieldError state={state} name="email" />
      </Field>
      <Field label="Message" htmlFor="body">
        <Textarea id="body" name="body" rows={6} required minLength={10} maxLength={5000} />
        <FieldError state={state} name="body" />
      </Field>

      {state.error ? (
        <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
          {state.error}
        </p>
      ) : null}
      <SubmitButton pendingLabel="Sending…">Send message</SubmitButton>
    </form>
  );
}
