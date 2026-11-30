import { createElement, type ComponentType } from "react";
import { notFound } from "next/navigation";
import { shortlistWorks } from "./works";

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
