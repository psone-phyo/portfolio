import { LOGO_BOUNDS, LOGO_COLORS, LOGO_CURSOR, LOGO_P } from "@/lib/logo";

/**
 * The pixel "P" logo as inline SVG. The cursor blinks like a terminal
 * (CSS in globals.css; it stays still for visitors who prefer reduced motion).
 * Decorative here: the link around it carries the accessible name.
 */
export function Logo({ className }: { className?: string }) {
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
