import { cacheLife } from "next/cache";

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

/** No contact links here: the blue band above and the header already have them. */
export async function SiteFooter({ name, hasPosts }: { name: string; hasPosts: boolean }) {
  const year = await currentYear();
  return (
    <footer className="wrap flex flex-col justify-between gap-x-8 gap-y-2 py-6 text-[0.9375rem] text-muted sm:flex-row sm:items-center">
      <p>
        © {year} {name}
      </p>
      {hasPosts ? (
        <a href="/rss.xml" className="flex h-11 items-center hover:text-foreground">
          RSS
        </a>
      ) : null}
    </footer>
  );
}
