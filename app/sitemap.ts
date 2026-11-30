import type { MetadataRoute } from "next";
import { apps, projects } from "@/lib/data";

const base = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, priority: 1 },
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}`, priority: 0.7 })),
    // App pages; Chairside's points at its case study, which is already listed above.
    ...apps.filter((a) => a.page?.startsWith("/apps/")).map((a) => ({ url: `${base}${a.page}`, priority: 0.6 })),
  ];
}
