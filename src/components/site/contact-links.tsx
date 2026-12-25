import { CONTACT } from "@/lib/site";
import type { IconName } from "@/lib/pixels";
import { PixelIcon } from "./pixel-icon";

/** The three ways to reach me, fixed in lib/site.ts. */
const LINKS: { label: string; href: string; icon: IconName }[] = [
  { label: "Email", href: `mailto:${CONTACT.email}`, icon: "mail" },
  { label: "LinkedIn", href: CONTACT.linkedin, icon: "linkedin" },
  { label: "GitHub", href: CONTACT.github, icon: "github" },
];

/** The header's compact version: icons only. */
export function ContactLinks() {
  return (
    <ul className="header-contact flex">
      {LINKS.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            aria-label={l.label}
            title={l.label}
            {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="contact-link flex size-11 items-center justify-center text-muted hover:text-foreground"
          >
            <PixelIcon name={l.icon} />
          </a>
        </li>
      ))}
    </ul>
  );
}
