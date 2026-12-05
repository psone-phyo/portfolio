import { cacheLife } from "next/cache";
import { getProfile } from "@/lib/queries/public";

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

/** Server Component: reads cached data, ships zero JavaScript to the browser. */
export async function SiteFooter() {
  const [profile, year] = await Promise.all([getProfile(), currentYear()]);
  const links = profile?.socialLinks ?? [];

  return (
    <footer className="mt-24 border-t border-border/60">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted sm:flex-row">
        <p>
          © {year} {profile?.name || "Portfolio"}
        </p>
        <ul className="flex flex-wrap gap-4">
          {links.map((l) => (
            <li key={l.url}>
              <a
                href={l.url}
                // mailto: opens the mail app; only web links get a new tab
                {...(l.url.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className="hover:text-accent-glow"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <a href="/rss.xml" className="hover:text-accent-glow">
              RSS
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
