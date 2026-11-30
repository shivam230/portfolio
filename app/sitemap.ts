import type { MetadataRoute } from "next";
import { apps, projects } from "@/lib/data";
import { SITE } from "@/lib/site";

// Stamped at build: every deploy is when the pages last changed.
const now = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({ url: `${SITE}/work/${p.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.8 })),
    // Build pages; Chairside's points at its case study, which is already listed above.
    ...apps
      .filter((a) => a.page?.startsWith("/apps/"))
      .map((a) => ({ url: `${SITE}${a.page}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
