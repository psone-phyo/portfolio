import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";

/*
  `(site)` is a ROUTE GROUP: the parentheses mean the folder name is NOT part
  of the URL. It lets the public pages share this header/footer while
  /dashboard and /login use a different layout.
*/
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <SiteHeader />
      <div id="content" className="mx-auto w-full max-w-5xl flex-1 px-6 pt-10">
        {children}
      </div>
      <SiteFooter />
    </>
  );
}
