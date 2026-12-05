"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

/*
  This is a Client Component ('use client') because it needs two browser-only
  things: usePathname() to highlight the current page, and useState for the
  mobile menu. Everything else in the layout stays a Server Component.

  Why the <Suspense> around the links? With Cache Components, Next.js
  prerenders pages ahead of time. On routes like /projects/[slug] the URL is
  only known when someone visits, so usePathname() has to wait. Only the links
  read the URL, so only they sit inside <Suspense>: the rest of the header is
  prerendered, and the fallback (the same links with nothing highlighted) is
  swapped for the highlighted version once the URL is known.
*/
export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <Link href="/" aria-label="Pyae Sone Phyo, home" className="rounded-sm p-1 -m-1">
          <Logo className="h-7 w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden gap-1 md:flex">
          <Suspense fallback={<NavLinks variant="desktop" pathname={null} />}>
            <CurrentNavLinks variant="desktop" />
          </Suspense>
        </nav>

        <button
          type="button"
          className="rounded-md p-2 text-muted hover:text-foreground md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border/60 px-6 py-3 md:hidden">
          <ul className="flex flex-col gap-1">
            <Suspense fallback={<NavLinks variant="mobile" pathname={null} />}>
              <CurrentNavLinks variant="mobile" onNavigate={() => setOpen(false)} />
            </Suspense>
          </ul>
        </nav>
      )}
    </header>
  );
}

type NavLinksProps = {
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
};

/** Reads the current URL. Must be rendered inside <Suspense>. */
function CurrentNavLinks(props: NavLinksProps) {
  const pathname = usePathname();
  return <NavLinks {...props} pathname={pathname} />;
}

/** The links themselves. pathname = null means "unknown yet": highlight nothing. */
function NavLinks({ variant, pathname, onNavigate }: NavLinksProps & { pathname: string | null }) {
  const isActive = (href: string) =>
    pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return LINKS.map((l) => {
    const active = isActive(l.href);
    const link = (
      <Link
        key={l.href}
        href={l.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          variant === "desktop"
            ? "rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground"
            : "block rounded-md px-3 py-2 text-sm text-muted hover:text-foreground",
          active && "bg-surface text-foreground",
        )}
      >
        {l.label}
      </Link>
    );
    return variant === "mobile" ? <li key={l.href}>{link}</li> : link;
  });
}
