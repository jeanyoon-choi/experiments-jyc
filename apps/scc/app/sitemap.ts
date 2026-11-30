import type { MetadataRoute } from "next";
import { shortlistWorks } from "@/components/2026-dec/works";
import { siteUrl } from "@/lib/site";

/** The exhibition guide and its works; the archive is reached from the home index. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/2026-dec`, changeFrequency: "weekly", priority: 1, images: [`${siteUrl}/images/2026-dec/share/guide.jpg`] },
    ...shortlistWorks.map((work) => ({
      url: `${siteUrl}/${work.slug}`,
      lastModified: new Date(`${work.date}T00:00:00.000Z`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: [`${siteUrl}/images/2026-dec/share/${work.slug}.jpg`],
    })),
    { url: siteUrl, changeFrequency: "weekly", priority: 0.5 },
  ];
}
