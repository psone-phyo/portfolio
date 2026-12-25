import { slugify } from "@/lib/utils";

export type Heading = { id: string; text: string };

/**
 * Gives every <h2> in a write-up an id, so it can be linked to, and returns the
 * list for the page's index. The HTML was sanitized before it was stored (see
 * lib/html.ts) and headings carry no attributes there, so matching "<h2>" is safe.
 */
export function withHeadingIds(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
    let id = slugify(text) || "section";
    while (headings.some((h) => h.id === id)) id += "-2";
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, headings };
}
