/** Paragraphs are separated by a blank line, the way they are typed in the dashboard. */
export function paragraphs(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Splits a job description into its opening lines and its bullet points. */
export function splitBullets(text: string): { intro: string[]; bullets: string[] } {
  const intro: string[] = [];
  const bullets: string[] = [];
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const bullet = line.match(/^[•*-]\s*(.+)$/);
    if (bullet) bullets.push(bullet[1]);
    else intro.push(line);
  }
  return { intro, bullets };
}
