import type { MetadataRoute } from "next";
import { getPublishedPosts, getPublishedProjects } from "@/lib/queries/public";
import { siteUrl } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [posts, projects] = await Promise.all([getPublishedPosts(), getPublishedProjects()]);

  // The blog joins with its first post, like in the menu.
  const fixed = ["", "/about", "/projects", ...(posts.length > 0 ? ["/blog"] : []), "/resume", "/contact"].map((path) => ({
    url: `${base}${path}`,
  }));

  return [
    ...fixed,
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, lastModified: p.updatedAt })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
