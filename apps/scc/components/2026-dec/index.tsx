import type { Metadata } from "next";
import { createElement, type ComponentType } from "react";
import { notFound } from "next/navigation";
import { siteAuthor, siteName } from "@/lib/site";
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
export function renderShortlistVersion(versions: ShortlistVersions, segments: readonly string[] = []) {
  if (segments.length > 1) notFound();
  const latest = Math.max(...Object.keys(versions).map(Number));
  const number = segments.length ? Number(segments[0]) : latest;
  const work = String(number) === (segments[0] ?? String(latest)) ? versions[number] : undefined;
  if (!work) notFound();
  return createElement(work);
}

/** A work's title, guide description, canonical address and share image; every version shares them. */
export function getShortlistMetadata(work: ShortlistWork): Metadata {
  const image = { url: `/images/2026-dec/share/${work.slug}.jpg`, width: 1200, height: 630, alt: `${work.title}의 모바일 화면` };
  return {
    title: work.title,
    description: work.description,
    alternates: { canonical: `/${work.slug}` },
    openGraph: { type: "website", url: `/${work.slug}`, siteName, title: `${work.title} — ${siteAuthor}`, description: work.description, locale: "ko_KR", images: [image] },
    twitter: { card: "summary_large_image", title: `${work.title} — ${siteAuthor}`, description: work.description, images: [image.url] },
  };
}
