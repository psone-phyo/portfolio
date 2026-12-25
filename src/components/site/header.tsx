"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ContactLinks } from "./contact-links";
import { Key } from "./key";
import { Logo } from "./logo";
import { PixelIcon } from "./pixel-icon";
import { useSlider } from "./use-slider";

type HeaderProps = { name: string; resumeUrl: string | null; hasPosts: boolean };

/*
  This is a Client Component ('use client') because it needs browser-only
  things: usePathname() to mark the current page and useState for the mobile menu.

  Why the <Suspense> boundaries? With Cache Components, Next.js prerenders pages
  ahead of time. On routes like /projects/[slug] the URL is only known when
  someone visits, so usePathname() has to wait. Only the parts that read the URL
  sit inside <Suspense>: the rest of the header is prerendered.
*/
export function SiteHeader({ name, resumeUrl, hasPosts }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // An empty blog is a dead end for a visitor, so the link waits for the first post.
  const links = [
    { href: "/projects", label: "Projects" },
    { href: "/about", label: "About" },
    ...(hasPosts ? [{ href: "/blog", label: "Blog" }] : []),
    { href: "/contact", label: "Contact" },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onBack = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onBack);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onBack);
    };
  }, [open]);

  return (
    <header className="site-header sticky top-0 z-40 border-b border-border bg-background">
      <div className="wrap flex h-16 items-center">
        <Link href="/" aria-label={`${name}, home`} className="-m-2 p-2" onNavigate={close}>
          <Logo className="h-7 w-auto" />
        </Link>

        {/* Whatever the page itself shows right now is hidden here: see "header" in globals.css */}
        <div className="ml-4 flex items-center max-[22rem]:ml-2">
          <span className="header-name hidden font-semibold [font-stretch:112%] sm:block lg:mr-2">{name}</span>
          <ContactLinks />
        </div>

        <nav aria-label="Main" className="ml-auto hidden self-stretch md:flex">
          <Suspense fallback={<DesktopTabs links={links} pathname={null} />}>
            <CurrentDesktopTabs links={links} />
          </Suspense>
        </nav>

        {resumeUrl ? (
          <div className="header-resume ml-auto md:ml-6">
            <Key href={resumeUrl} label="Resume" icon="resume" look="solid" className="key-small" />
          </div>
        ) : null}

        <button
          type="button"
          className={cn("-mr-2.5 flex size-11 items-center justify-center md:hidden", resumeUrl ? "ml-2" : "ml-auto")}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <PixelIcon name={open ? "close" : "menu"} />
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="menu-drop border-t border-border md:hidden">
          <Suspense fallback={<MobileLinks links={links} pathname={null} onNavigate={close} />}>
            <CurrentMobileLinks links={links} onNavigate={close} />
          </Suspense>
        </nav>
      )}
    </header>
  );
}

type Links = { href: string; label: string }[];

const isActive = (pathname: string | null, href: string) =>
  pathname === href || !!pathname?.startsWith(`${href}/`);

/** Reads the current URL, so it must be rendered inside <Suspense>. */
function CurrentDesktopTabs({ links }: { links: Links }) {
  return <DesktopTabs links={links} pathname={usePathname()} />;
}

/** The tabs themselves. pathname = null means "unknown yet": mark nothing. */
function DesktopTabs({ links, pathname }: { links: Links; pathname: string | null }) {
  const ref = useSlider<HTMLUListElement>(pathname, { followPointer: true });
  return (
    <ul ref={ref} className="slider flex">
      {links.map((l) => (
        <li key={l.href} className="flex">
          <Link
            href={l.href}
            data-tab
            aria-current={isActive(pathname, l.href) ? "page" : undefined}
            className="flex items-center px-4 text-[0.9375rem] text-muted transition-colors hover:text-foreground aria-[current=page]:text-foreground"
          >
            {l.label}
          </Link>
        </li>
      ))}
      <li aria-hidden="true" className="slider-mark slider-bar" />
    </ul>
  );
}

function CurrentMobileLinks(props: { links: Links; onNavigate: () => void }) {
  return <MobileLinks {...props} pathname={usePathname()} />;
}

function MobileLinks({ links, pathname, onNavigate }: { links: Links; pathname: string | null; onNavigate: () => void }) {
  return (
    <ul className="wrap pb-4">
      {links.map((l) => (
        <li key={l.href} className="border-b border-border last:border-0">
          <Link
            href={l.href}
            onNavigate={onNavigate}
            aria-current={isActive(pathname, l.href) ? "page" : undefined}
            className="sign flex items-center justify-between py-4 text-2xl aria-[current=page]:text-accent-glow"
          >
            {l.label}
            <PixelIcon name="arrow" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
