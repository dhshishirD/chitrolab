import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { TOOLS } from "@/config/tools";
import { TEMPLATE_CATEGORIES } from "@/data/templates/categories";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = SITE_CONFIG.url;

  const staticPaths = [
    "/",
    "/en",
    "/templates",
    "/en/templates",
    "/terms",
    "/privacy",
    "/licenses",
    "/report",
  ];
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${base}${p === "/" ? "" : p}`,
    lastModified: now,
    changeFrequency: p === "/" || p === "/en" ? "daily" : "monthly",
    priority: p === "/" || p === "/en" ? 1.0 : 0.6,
  }));

  const toolEntries: MetadataRoute.Sitemap = TOOLS.flatMap((tool) => [
    {
      url: `${base}/${tool.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${base}/en/${tool.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
  ]);

  const templateEntries: MetadataRoute.Sitemap = TEMPLATE_CATEGORIES.flatMap((cat) => [
    {
      url: `${base}/templates/${cat.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${base}/en/templates/${cat.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    },
  ]);

  return [...staticEntries, ...toolEntries, ...templateEntries];
}
