import type { Metadata, Viewport } from "next";
import { getShortlistMetadata, getShortlistParams, getShortlistWork, renderShortlistVersion } from "@/components/2026-dec";
import { versions } from "@/components/2026-dec/left-right-naver-news";

const work = getShortlistWork("left-right-naver-news");

export const dynamicParams = false;
export const metadata: Metadata = getShortlistMetadata(work);
export const viewport: Viewport = work.viewport ?? {};

export function generateStaticParams() {
  return getShortlistParams(versions);
}

export default async function ShortlistWorkPage({ params }: { params: Promise<{ version?: string[] }> }) {
  return renderShortlistVersion(versions, (await params).version, work);
}
