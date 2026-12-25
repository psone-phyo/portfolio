import { isWide } from "@/lib/flaps";

/**
 * One letter of a split-flap board: the four layers that lib/flaps.ts animates.
 * It is plain HTML, so the letter is there before (and without) JavaScript.
 */
export function FlapCell({ char }: { char: string }) {
  const wide = isWide(char) ? "" : undefined;
  return (
    <span className="flap" data-flap-cell data-char={char}>
      {["flap-top", "flap-bottom", "flap-top flap-leaf", "flap-bottom flap-leaf"].map((layer) => (
        <span key={layer} className={`flap-half ${layer}`} data-wide={wide}>
          <span>{char}</span>
        </span>
      ))}
    </span>
  );
}
