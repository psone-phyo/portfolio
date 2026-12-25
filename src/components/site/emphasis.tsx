/*
  Figures and dates are what people look for when they skim a CV, so they are
  brighter than the words around them: "4", "80+", "1,500–2,000+", "May 2027".
  Digits glued to a word ("OAuth2", "A012", "v1.7") are names, not figures, and
  are left alone.
*/
const MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*";
const NUMBER = "\\d[\\d,]*(?:\\.\\d+)?";
const FIGURE = new RegExp(
  `((?<![\\w.])(?:${MONTH} \\d{4}|${NUMBER}(?:\\s?[–-]\\s?${NUMBER})?[+%]?)(?![\\w]))`,
  "g",
);

/** Plain text with its figures picked out. The parent sets the quiet colour. */
export function Emphasis({ text }: { text: string }) {
  // split() with a capturing group keeps the matches, at the odd positions.
  return text.split(FIGURE).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}
