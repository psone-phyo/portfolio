import { NotFoundBoard } from "@/components/site/not-found-board";
import { SiteShell } from "@/components/site/site-shell";

/** Addresses that match no page. Next.js gives these only the root layout, so the site's header comes along here. */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundBoard />
    </SiteShell>
  );
}
