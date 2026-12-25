import { ICON_PATHS, type IconName } from "@/lib/pixels";
import { cn } from "@/lib/utils";

/**
 * One of the site's own pixel icons, drawn on the same kind of grid as the
 * logo. Always decorative: the link or button around it carries the name.
 */
export function PixelIcon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={cn("size-6 shrink-0", className)}
    >
      <path d={ICON_PATHS[name]} fill="currentColor" />
    </svg>
  );
}
