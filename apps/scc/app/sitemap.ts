import type { MetadataRoute } from "next";
import { shortlistWorks } from "@/components/2026-dec/works";
import { getSccNavigationItems } from "@/foundations/navigation/experiments";
import { siteUrl } from "@/lib/site";

/** The exhibition guide and its works first, then every archive experiment at its primary route. */
export default function sitemap(): MetadataRoute.Sitemap {
  const shortlist = new Set(shortlistWorks.map((work) => `/${work.slug}`));
  const archive = getSccNavigationItems().flatMap((item) => {
    const href = item.routes[0]?.href;
    return href?.startsWith("/") && !shortlist.has(href) ? [{ href, date: item.date }] : [];
  });
  return [
    { url: `${siteUrl}/2026-dec`, changeFrequency: "weekly", priority: 1, images: [`${siteUrl}/images/2026-dec/share/guide.jpg`] },
    ...shortlistWorks.map((work) => ({
      url: `${siteUrl}/${work.slug}`,
      lastModified: new Date(`${work.date}T00:00:00.000Z`),
      changeFrequency: "weekly" as const,
      priority: 0.9,
      images: [`${siteUrl}/images/2026-dec/share/${work.slug}.jpg`],
    })),
    { url: siteUrl, changeFrequency: "weekly", priority: 0.6 },
    ...archive.map(({ href, date }) => ({
      url: `${siteUrl}${href}`,
      lastModified: new Date(`${date}T00:00:00.000Z`),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}
