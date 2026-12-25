import Link from "next/link";
import { PixelIcon } from "./pixel-icon";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="back-link mb-6 mt-8 inline-flex h-11 items-center gap-3 text-muted hover:text-foreground sm:mb-10 sm:mt-12">
      <PixelIcon name="back" className="size-[1.125rem]" />
      {children}
    </Link>
  );
}
