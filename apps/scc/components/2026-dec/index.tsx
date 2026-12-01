import type { Metadata } from "next";
import { createElement, Fragment, type ComponentType } from "react";
import { notFound } from "next/navigation";
import { siteAuthor, siteName, sitePerson, siteUrl } from "@/lib/site";
import { shortlistWorks, type ShortlistWork } from "./works";

/** A work's numbered folders; the largest number is the one its address shows. */
export type ShortlistVersions = Readonly<Record<number, ComponentType>>;

export function getShortlistWork(slug: string) {
  const work = shortlistWorks.find((candidate) => candidate.slug === slug);
  if (!work) throw new Error(`No shortlisted work "${slug}"`);
  return work;
}

/** `/<slug>` and one `/<slug>/<n>` per version. */
export function getShortlistParams(versions: ShortlistVersions) {
  return [{ version: [] as string[] }, ...Object.keys(versions).map((version) => ({ version: [version] }))];
}

/** The version an address names, or the largest when it names none. */
export function renderShortlistVersion(versions: ShortlistVersions, segments: readonly string[] = [], about?: ShortlistWork) {
  if (segments.length > 1) notFound();
  const latest = Math.max(...Object.keys(versions).map(Number));
  const number = segments.length ? Number(segments[0]) : latest;
  const work = String(number) === (segments[0] ?? String(latest)) ? versions[number] : undefined;
  if (!work) notFound();
  if (!about) return createElement(work);
  return createElement(Fragment, null, createElement(JsonLd, { data: getShortlistJsonLd(about) }), createElement(work));
}

const workKeywords = ["모바일 웹 아트", "인터랙티브 아트", "넷 아트", "소프트 코딩", "Soft Coding Club"];

/**
 * A work's title, guide description, canonical address and share image; every
 * version shares them. A work with a `credit` carries that name, not the
 * artist's, everywhere a search result or a share card would show one.
 */
export function getShortlistMetadata(work: ShortlistWork): Metadata {
  const credit = work.credit ?? siteAuthor;
  const title = `${work.title} — ${credit}`;
  const image = { url: `/images/2026-dec/share/${work.slug}.jpg`, width: 1200, height: 630, alt: `${work.title}의 모바일 화면` };
  return {
    title,
    description: work.description,
    keywords: [work.title, ...(work.credit ? [] : [siteAuthor, "최정윤"]), ...workKeywords],
    authors: [{ name: credit }],
    creator: credit,
    alternates: { canonical: `/${work.slug}` },
    openGraph: { type: "website", url: `/${work.slug}`, siteName: work.credit ?? siteName, title, description: work.description, locale: "ko_KR", images: [image] },
    twitter: { card: "summary_large_image", title, description: work.description, images: [image.url] },
  };
}

/** Structured data for a work: what it is, who made it, where it lives. */
export function getShortlistJsonLd(work: ShortlistWork) {
  return {
    "@context": "https://schema.org",
    "@type": "VisualArtwork",
    name: work.title,
    description: work.description,
    url: `${siteUrl}/${work.slug}`,
    image: `${siteUrl}/images/2026-dec/share/${work.slug}.jpg`,
    artform: "Interactive web artwork",
    artMedium: "Mobile web",
    inLanguage: "ko",
    dateCreated: work.date.slice(0, 4),
    creator: work.credit ? { "@type": "Organization", name: work.credit } : sitePerson,
    isPartOf: { "@type": "CollectionPage", name: siteName, url: `${siteUrl}/2026-dec` },
  };
}

/** A `<script type="application/ld+json">` for the page it is rendered in. */
export function JsonLd({ data }: { data: object }) {
  return createElement("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") } });
}
