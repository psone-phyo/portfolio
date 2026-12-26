import { CONTACT } from "@/lib/site";
import type { IconName } from "@/lib/pixels";
import { PixelIcon } from "./pixel-icon";

/** The three ways to reach me, fixed in lib/site.ts. */
const LINKS: { label: string; href: string; icon: IconName }[] = [
  { label: CONTACT.email, href: `mailto:${CONTACT.email}`, icon: "mail" },
  { label: "LinkedIn", href: CONTACT.linkedin, icon: "linkedin" },
  { label: "GitHub", href: CONTACT.github, icon: "github" },
];

/** The footer's contact links. The Contact page has its own, so CSS leaves these out there. */
export function ContactLinks() {
  return (
    <ul className="footer-contact flex-wrap gap-x-8">
      {LINKS.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="contact-link flex h-12 items-center gap-2.5 text-foreground"
          >
            <PixelIcon name={l.icon} />
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
