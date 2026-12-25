import { CONTACT } from "@/lib/site";
import type { IconName } from "@/lib/pixels";
import { cn } from "@/lib/utils";
import { PixelIcon } from "./pixel-icon";

/** The three ways to reach me. Fixed in lib/site.ts, so they are on every page. */
export const CONTACT_LINKS: { label: string; href: string; icon: IconName }[] = [
  { label: "Email", href: `mailto:${CONTACT.email}`, icon: "mail" },
  { label: "LinkedIn", href: CONTACT.linkedin, icon: "linkedin" },
  { label: "GitHub", href: CONTACT.github, icon: "github" },
];

/** Compact version: icons, with or without their names. */
export function ContactLinks({ showLabels = false, className }: { showLabels?: boolean; className?: string }) {
  return (
    <ul className={cn("flex", className)}>
      {CONTACT_LINKS.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            aria-label={showLabels ? undefined : l.label}
            title={showLabels ? undefined : l.label}
            {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={cn(
              "contact-link flex h-11 items-center gap-2.5 text-muted hover:text-foreground",
              !showLabels && "w-11 justify-center",
            )}
          >
            <PixelIcon name={l.icon} />
            {showLabels ? l.label : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
