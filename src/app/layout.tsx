import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { siteUrl } from "@/lib/env";
import { getProfile } from "@/lib/queries/public";
import "./globals.css";

/*
  One variable font for everything. Its width axis goes from narrow to extra
  wide, so the big sign lettering and the running text are the same family.
*/
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const NAME = "Pyae Sone Phyo";

const metadata: Metadata = {
  // Makes relative URLs in metadata (like og:image) absolute.
  metadataBase: new URL(siteUrl()),
  title: { default: `${NAME} | Portfolio`, template: `%s | ${NAME}` },
  description: "Full-stack developer in Singapore. Experience, projects and contact details.",
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
  openGraph: {
    type: "website",
    siteName: `${NAME} | Portfolio`,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

/** The tab icon uploaded in the dashboard replaces the generated ones (app/icon.tsx, app/apple-icon.tsx). */
export async function generateMetadata(): Promise<Metadata> {
  const favicon = (await getProfile())?.faviconUrl;
  return favicon ? { ...metadata, icons: { icon: favicon, apple: favicon } } : metadata;
}

export const viewport: Viewport = {
  themeColor: "#0a0e17",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
