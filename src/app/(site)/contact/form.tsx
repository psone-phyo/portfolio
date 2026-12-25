"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { FieldError } from "@/components/dash/form-bits";
import { KeyFaces, keyClass } from "@/components/site/key";
import { sendMessage } from "./actions";

const field = "h-12 border-transparent bg-raised text-base hover:border-border";

function SendButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={keyClass("solid")}>
      <KeyFaces label={pending ? "Sending…" : "Send message"} trailingIcon="arrow" />
    </button>
  );
}

export function ContactForm() {
  const [state, action] = useActionState(sendMessage, {});

  if (state.ok) {
    return (
      <p role="status" className="on-blue rounded-md px-5 py-4 text-lg font-semibold">
        Your message is on its way. I’ll reply by email.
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
        <Input id="name" name="name" defaultValue={state.typed?.name} autoComplete="name" required maxLength={100} className={field} />
        <FieldError state={state} name="name" />
      </Field>
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" defaultValue={state.typed?.email} autoComplete="email" required maxLength={200} className={field} />
        <FieldError state={state} name="email" />
      </Field>
      <Field label="Message" htmlFor="body">
        <Textarea id="body" name="body" defaultValue={state.typed?.body} rows={7} required minLength={10} maxLength={5000} className={`${field} h-auto`} />
        <FieldError state={state} name="body" />
      </Field>

      {state.error ? (
        <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
          {state.error}
        </p>
      ) : null}
      <SendButton />
    </form>
  );
}
