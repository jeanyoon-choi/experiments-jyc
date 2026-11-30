import type { Metadata, Viewport } from "next";
import ShortlistGuide from "@/components/2026-dec/guide";

export const metadata: Metadata = {
  title: "SCC",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function ShortlistGuidePage() {
  return <ShortlistGuide />;
}
