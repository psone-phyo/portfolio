import { getLatestPosts, getProfile } from "@/lib/queries/public";
import { SiteFooter } from "./footer";
import { SiteHeader } from "./header";
import { NeonLight } from "./neon";

/** Header, main area and footer of every public page. Both queries are cached, so this stays static. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [profile, posts] = await Promise.all([getProfile(), getLatestPosts(1)]);
  const name = profile?.name || "Portfolio";
  const hasPosts = posts.length > 0;

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>
      <SiteHeader name={name} logo={profile?.logoUrl ?? null} resumeUrl={profile?.resumeUrl ?? null} hasPosts={hasPosts} />
      <main id="content" className="flex-1">
        {children}
      </main>
      <NeonLight />
      <SiteFooter name={name} hasPosts={hasPosts} />
    </>
  );
}
