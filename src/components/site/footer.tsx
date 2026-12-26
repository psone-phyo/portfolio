import { cacheLife } from "next/cache";
import { ContactLinks } from "./contact-links";

/*
  new Date() is "unstable" during prerender, so Next.js rejects it in a normal
  component. Wrapping it in 'use cache' makes the result a cached value
  (refreshed daily), which is exactly what a copyright year should be.
*/
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getUTCFullYear();
}

/** How to reach me, at the end of every page. */
export async function SiteFooter({ name, hasPosts }: { name: string; hasPosts: boolean }) {
  const year = await currentYear();
  return (
    <footer className="mt-20 border-t border-border sm:mt-28">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6 text-muted">
        <ContactLinks />
        <div className="flex items-center gap-x-6">
          <p>
            © {year} {name}
          </p>
          {hasPosts ? (
            <a href="/rss.xml" className="flex h-11 items-center hover:text-foreground">
              RSS
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
