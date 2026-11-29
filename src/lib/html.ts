import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * Clean HTML coming from the rich-text editor BEFORE it is stored.
 *
 * Why? We later render it with dangerouslySetInnerHTML. Without sanitizing, a
 * pasted <script> or `onerror=` attribute would run in every visitor's browser
 * (stored XSS). Even though only the admin writes content, a compromised
 * session or a pasted snippet is enough, so we use an allowlist: anything not
 * listed here is removed.
 */
export function sanitizeRichText(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: [
      "h2", "h3", "h4", "p", "br", "hr", "strong", "em", "s", "code", "pre",
      "blockquote", "ul", "ol", "li", "a", "img",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      code: ["class"], // language-xxx for code blocks
      pre: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["https"] },
    transformTags: {
      // Links that open a new tab must not hand the new page access to ours.
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow" }, true),
    },
  });
}
