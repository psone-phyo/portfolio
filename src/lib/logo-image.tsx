import { ImageResponse } from "next/og";
import { LOGO_COLORS, LOGO_CURSOR, LOGO_P } from "@/lib/logo";

/**
 * Renders the pixel logo to a PNG with next/og, at any size.
 * Used by app/icon.tsx (browser tab) and app/apple-icon.tsx (iPhone home screen).
 * `rounded`: the tab icon gets rounded corners; iOS rounds the corners itself.
 */
export function logoImage(px: number, { rounded }: { rounded: boolean }) {
  return new ImageResponse(
    (
      <svg width={px} height={px} viewBox="0 0 16 16" shapeRendering="crispEdges">
        <rect width={16} height={16} rx={rounded ? 3 : 0} fill={LOGO_COLORS.background} />
        {LOGO_P.map((r) => (
          <rect key={`p${r.x}-${r.y}`} x={r.x} y={r.y} width={r.width} height={1} fill={LOGO_COLORS.p} />
        ))}
        {LOGO_CURSOR.map((r) => (
          <rect key={`c${r.x}-${r.y}`} x={r.x} y={r.y} width={r.width} height={1} fill={LOGO_COLORS.cursor} />
        ))}
      </svg>
    ),
    { width: px, height: px },
  );
}
