import type { MetadataRoute } from "next";
import { OFFERS } from "@/lib/offers";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...OFFERS.map((o) => ({ url: `${SITE_URL}/ott/${o.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
