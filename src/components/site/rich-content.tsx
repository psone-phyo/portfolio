/**
 * Renders HTML produced by the rich-text editor. The HTML was sanitized with
 * an allowlist BEFORE being saved (see lib/html.ts), which is what makes
 * dangerouslySetInnerHTML acceptable here.
 */
export function RichContent({ html }: { html: string }) {
  return <div className="rich" dangerouslySetInnerHTML={{ __html: html }} />;
}
