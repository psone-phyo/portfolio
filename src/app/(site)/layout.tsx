import { SiteShell } from "@/components/site/site-shell";

/*
  `(site)` is a ROUTE GROUP: the parentheses mean the folder name is NOT part
  of the URL. It lets the public pages share this header/footer while
  /dashboard and /login use a different layout.
*/
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteShell>{children}</SiteShell>;
}
