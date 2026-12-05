import { logoImage } from "@/lib/logo-image";

// Browser-tab icon, generated at build time from the pixel grid in lib/logo.ts.
// 32px = 2 screen pixels per logo pixel, so it stays sharp on retina screens.
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return logoImage(size.width, { rounded: true });
}
