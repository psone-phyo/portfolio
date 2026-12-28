import { LOGO_BOUNDS, LOGO_COLORS, LOGO_CURSOR, LOGO_P } from "@/lib/logo";

/**
 * The logo in the header. `src` is the one uploaded in the dashboard; without it, this is the
 * pixel "P" as inline SVG. Its cursor blinks like a terminal (CSS in
 * globals.css; it stays still for visitors who prefer reduced motion).
 * Decorative here: the link around it carries the accessible name.
 */
export function Logo({ src, className }: { src: string | null; className?: string }) {
  if (src) {
    // A plain <img>: a logo this small has nothing to gain from next/image.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={className} />;
  }

  const { x, y, width, height } = LOGO_BOUNDS;
  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {LOGO_P.map((r) => (
        <rect key={`p${r.x}-${r.y}`} x={r.x} y={r.y} width={r.width} height={1} fill={LOGO_COLORS.p} />
      ))}
      <g className="logo-cursor">
        {LOGO_CURSOR.map((r) => (
          <rect key={`c${r.x}-${r.y}`} x={r.x} y={r.y} width={r.width} height={1} fill={LOGO_COLORS.cursor} />
        ))}
      </g>
    </svg>
  );
}
