import { z } from "zod";

/*
  Shared shape returned by every Server Action that backs a form.
  (This file has no "use server" directive on purpose: files with that
  directive may only export async functions, not types or helpers.)
*/
export type ActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** What was typed, sent back with an error: React empties a form once its action has run. */
  typed?: Record<string, string>;
};

export function fromZod(error: z.ZodError): ActionState {
  return {
    error: "Please fix the highlighted fields.",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

/** Read a text field from FormData as a trimmed string ("" when missing). */
export function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

/** Empty string -> null, so optional columns stay NULL instead of "". */
export function orNull(value: string): string | null {
  return value === "" ? null : value;
}

/** "react, next.js ,  node" -> ["react", "next.js", "node"] (deduplicated) */
export function splitList(value: string): string[] {
  return [...new Set(value.split(",").map((s) => s.trim()).filter(Boolean))];
}
