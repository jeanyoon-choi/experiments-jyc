import type { Metadata } from "next";
import GoogleAnalytics from "@/components/analytics/google-analytics";
import { siteAuthor, siteDescription, siteUrl } from "@/lib/site";
import StyledComponentsRegistry from "@/lib/styled-components-registry";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "SCC",
  description: siteDescription,
  openGraph: { type: "website", siteName: "SCC", description: siteDescription },
  authors: [{ name: siteAuthor }],
  creator: siteAuthor,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Marks the exp-jyc alias before paint so static navigation pages
            show its label; see foundations/navigation HomeBrand. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(location.hostname==="exp-jyc.vercel.app")document.documentElement.dataset.sccHost="exp-jyc"`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
