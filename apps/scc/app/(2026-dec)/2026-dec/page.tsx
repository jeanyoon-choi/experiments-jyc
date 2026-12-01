import type { Metadata, Viewport } from "next";
import ShortlistGuide from "@/components/2026-dec/guide";
import { JsonLd } from "@/components/2026-dec";
import { shortlistLinks, shortlistWorks } from "@/components/2026-dec/works";
import { siteName, sitePerson, siteUrl } from "@/lib/site";

const entries = [...shortlistWorks.map((work) => ({ ...work, href: `${siteUrl}/${work.slug}` })), ...shortlistLinks].sort((a, b) => a.slug.localeCompare(b.slug));

const description =
  "최정윤(Jeanyoon Choi)의 모바일 소프트 코딩 작업 모음. 릴스, 카카오톡, 뉴스, 지하철 노선도, 전단지처럼 매일 보는 화면을 détournement, 전복적으로 활용하는 네오 웹 다다 팝 실험.";
const image = { url: "/images/2026-dec/share/guide.jpg", width: 1200, height: 630, alt: "열두 작품의 모바일 화면" };

export const metadata: Metadata = {
  title: siteName,
  description,
  keywords: ["최정윤", "Jeanyoon Choi", "Soft Coding Club", "소프트 코딩", "모바일 웹 아트", "인터랙티브 아트", "넷 아트", "détournement", "네오 다다", ...entries.map((entry) => entry.title)],
  alternates: { canonical: "/2026-dec" },
  openGraph: { type: "website", url: "/2026-dec", siteName, title: siteName, description, locale: "ko_KR", images: [image] },
  twitter: { card: "summary_large_image", title: siteName, description, images: [image.url] },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function ShortlistGuidePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: siteName,
          description,
          url: `${siteUrl}/2026-dec`,
          inLanguage: "ko",
          author: sitePerson,
          image: `${siteUrl}/images/2026-dec/share/guide.jpg`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: entries.map((entry, index) => ({ "@type": "ListItem", position: index + 1, name: entry.title, url: entry.href })),
          },
        }}
      />
      <ShortlistGuide />
    </>
  );
}
