import { logoImage } from "@/lib/logo-image";

// iPhone/iPad home-screen icon. 176 = 11 x 16, so every logo pixel is a whole
// number of screen pixels (Apple recommends 180; 176 avoids blurry edges).
export const size = { width: 176, height: 176 };
export const contentType = "image/png";

export default function AppleIcon() {
  return logoImage(size.width, { rounded: false });
}
