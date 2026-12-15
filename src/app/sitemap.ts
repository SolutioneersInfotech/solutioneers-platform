import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/articles";
import { serviceGroups, industries } from "@/lib/offerings";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles();
  const base = "https://solutioneers.in";
  return [
    { url: base, priority: 1 },
    { url: `${base}/products`, priority: 0.8 },
    { url: `${base}/privacy`, priority: 0.5 },
    { url: `${base}/terms-of-service`, priority: 0.5 },
    { url: `${base}/data-deletion`, priority: 0.5 },
    { url: `${base}/articles`, priority: 0.8 },
    ...articles.map((a) => ({
      url: `${base}/articles/${a.slug}`,
      lastModified: new Date(a.modifiedAt || a.publishedAt),
      priority: 0.7,
    })),
    ...serviceGroups.map((s) => ({
      url: `${base}/services/${s.slug}`,
      priority: 0.8,
    })),
    ...industries.map((i) => ({
      url: `${base}/industries/${i.slug}`,
      priority: 0.6,
    })),
  ];
}
