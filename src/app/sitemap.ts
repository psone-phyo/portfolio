import type { MetadataRoute } from "next";
import { getPublishedPosts, getPublishedProjects } from "@/lib/queries/public";
import { siteUrl } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [posts, projects] = await Promise.all([getPublishedPosts(), getPublishedProjects()]);

  const fixed = ["", "/about", "/projects", "/blog", "/resume", "/contact"].map((path) => ({
    url: `${base}${path}`,
  }));

  return [
    ...fixed,
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, lastModified: p.updatedAt })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
