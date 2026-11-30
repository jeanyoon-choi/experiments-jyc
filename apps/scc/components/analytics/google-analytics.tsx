"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";

/**
 * The GA4 web stream for SCC. One ID serves both `scc-jyc.vercel.app` and its
 * alias `exp-jyc.vercel.app`, so the two are counted in one property and told
 * apart by hostname. Empty would mean no stream: nothing is loaded.
 */
const measurementId: string = "G-7PWC17W7VY";

function isLocalDevelopmentHost(hostname: string) {
  if (
    hostname === "localhost" ||
    hostname === "::1" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local")
  ) {
    return true;
  }
  if (hostname.startsWith("10.") || hostname.startsWith("192.168.")) return true;
  const privateRange = hostname.match(/^172\.(\d{1,3})\./);
  return Boolean(privateRange && Number(privateRange[1]) >= 16 && Number(privateRange[1]) <= 31);
}

/** Loads GA on public hosts only; route changes are counted by GA's own history tracking. */
export default function GoogleAnalytics() {
  const enabled = useSyncExternalStore(
    () => () => undefined,
    () => Boolean(measurementId) && !isLocalDevelopmentHost(window.location.hostname),
    () => false,
  );

  if (!enabled) return null;

  return (
    <>
      <Script async src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${measurementId}');`}
      </Script>
    </>
  );
}
