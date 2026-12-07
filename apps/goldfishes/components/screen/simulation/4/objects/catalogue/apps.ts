// 앱 아이콘 (기호의 파티): about a hundred of the world's most used apps as their icons sit
// on a phone's home screen — not the bare logo but the icon as shipped: the glyph at the scale and place it has
// on its iOS tile, as an injection-moulded part, each separately coloured part of a multi-colour glyph its own layer.
// The tile itself and every colour are not kept: the icon is its mark alone, one material (see kindOf).
//
// Which apps: the 2025 global download leaders (AppTweak's 2025 worldwide ranking,
// https://www.apptweak.com/en/reports/most-downloaded-apps-globally-android-ios; Appfigures' monthly charts via
// https://backlinko.com/most-popular-apps; Sensor Tower's State of Mobile 2026,
// https://tools.prnewswire.com/en-us/live/20813/release/20260225EN94109), with each region's own leaders: China by
// QuestMobile MAU (https://www.remio.ai/post/douyin-crosses-1-billion-but-the-app-top30-headline-mixes-two-rankings,
// https://www.ciw.news/p/china-internet-overview), Korea by IGAWorks Mobile Index 2025
// (https://www.digitaltoday.co.kr/en/view/703/youtube-most-used-app-in-south-korea-in-2025-chatgpt-tops-new-installs),
// India by Sensor Tower 2025 (https://techcrunch.com/2026/01/21/indias-app-downloads-rebounded-to-25-5-billion-in-2025-fueled-by-ai-assistants-and-microdrama-boom/).
//
// Marks: simple-icons (CC0 path data; every mark remains its owner's trademark) and, for AI apps without a
// simple-icons mark, @lobehub/icons-static-svg (MIT), copied in below. Google's multi-colour icons are divided as
// the shipped 2020 icon SVGs are (Wikimedia Commons: Maps https://commons.wikimedia.org/wiki/File:Google_Maps_icon_(2020).svg,
// Drive https://commons.wikimedia.org/wiki/File:Google_Drive_icon_(2020).svg, Meet
// https://commons.wikimedia.org/wiki/File:Google_Meet_icon_(2020).svg, Calendar
// https://commons.wikimedia.org/wiki/File:Google_Calendar_icon_(2020).svg). Each icon's composition
// (glyph scale and placement) follows its App Store listing (https://apps.apple.com/).
//
// Not here because no exact mark is available locally (simple-icons removed them at the owners' request or never
// had them), rather than invented: Amazon, Temu, SHEIN, Walmart, Mercado Libre, CapCut, LinkedIn, Microsoft
// Outlook/Teams/Word/Excel/Edge, Slack, Canva, Disney+, Prime Video, Coupang, 배달의민족, 토스, 당근, PayPay,
// Mercari, Taobao (its icon is 淘 alone, simple-icons ships the 淘宝 Taobao lockup), Lazada, Flipkart, Meesho, JD, Pinduoduo, DingTalk, Zoom's camera (only its wordmark ships), Zalo's
// bubble, Google Photos' 2025 icon, Weibo and QQ (their app icons are not the mono mark), and games whose icons are
// character art (PUBG Mobile, Free Fire, Candy Crush, Fortnite).//
// Three files beside this one: the rows (apps-icons.ts), the marks copied in (apps-paths.ts) and the polygon toolkit
// the glyphs are composed with (polygons.ts).

import { ICONS, type Icon } from "./apps-icons.ts";
import { pathOf } from "./polygons.ts";
import type { CatalogueGroup, CatalogueKind, ReliefLayer } from "./types.ts";

/** The glyph's height. */
const GLYPH = { height: 0.065 };

function kindOf(icon: Icon): CatalogueKind {
  const [cx, cy] = icon.at ?? [12, 12];
  const x0 = cx - icon.side / 2;
  const y0 = cy - icon.side / 2;
  // The icon is its mark alone, never the tile it sits on (the tile only frames the mark: `side`, `at`).
  const layers: ReliefLayer[] = [
    ...icon.parts.map((part) => ({
      d: typeof part.d === "string" ? part.d : pathOf(part.d),
      height: part.height ?? GLYPH.height,
      ...(part.stroke ? { stroke: part.stroke } : {}),
    })),
  ];
  return {
    id: icon.id,
    label: icon.label,
    feed: icon.feed,
    sub: icon.sub,
    source: icon.source,
    make: { source: "relief", viewBox: [x0, y0, icon.side, icon.side], layers },
  };
}

const apps: CatalogueGroup = { id: "apps", label: "앱 아이콘", kinds: ICONS.map(kindOf) };

export default apps;