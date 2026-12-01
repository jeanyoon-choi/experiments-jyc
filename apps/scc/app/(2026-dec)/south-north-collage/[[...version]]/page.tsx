import type { Metadata, Viewport } from "next";
import { getShortlistMetadata, getShortlistParams, getShortlistWork, renderShortlistVersion } from "@/components/2026-dec";
import { versions } from "@/components/2026-dec/south-north-collage";

const work = getShortlistWork("south-north-collage");

export const dynamicParams = false;
export const metadata: Metadata = getShortlistMetadata(work);
export const viewport: Viewport = work.viewport ?? {};

export function generateStaticParams() {
  return getShortlistParams(versions);
}

export default async function ShortlistWorkPage({ params }: { params: Promise<{ version?: string[] }> }) {
  return renderShortlistVersion(versions, (await params).version, work);
}
