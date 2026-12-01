/**
 * The public address every canonical link, sitemap entry and share image is
 * written against. `exp-jyc.vercel.app` is an alias of the same deployment, so
 * its pages name this address as their canonical one.
 */
export const siteUrl = "https://scc-jyc.vercel.app";
export const siteName = "Jeanyoon Choi’s Soft Coding Experiments";
export const siteAuthor = "Jeanyoon Choi";
export const siteDescription = "Soft coding experiments by Jeanyoon Choi: mobile, multi-device and generative web works.";
/** schema.org Person for the artist. */
export const sitePerson = { "@type": "Person", name: siteAuthor, alternateName: "최정윤", url: "https://jeanyoon.ch/oi" } as const;
