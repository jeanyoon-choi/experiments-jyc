import type { Viewport } from "next";

/**
 * The shortlist for the December 2026 exhibition: works copied out of the
 * experiment archive and adjusted here from then on. A later shortlist gets
 * its own dated folder. `slug` is the public address (`/<slug>`) and the name
 * of the work's folder in both `components/2026-dec` and `app/(2026-dec)`;
 * `title` is the page title. Each work's guide screenshot is
 * `public/images/2026-dec/<slug>.webp`, a 390 × 844 capture.
 */
export type ShortlistWork = {
  slug: string;
  title: string;
  /** What the work is and what the visitor does, as the guide (`/2026-dec`) says it. */
  description: string;
  /** The archive variant version 1 was copied from. */
  from: string;
  /** Who the work is credited to in print and in search results, when not the artist by name. */
  credit?: string;
  /** ISO date the work entered the shortlist. */
  date: string;
  viewport?: Viewport;
};

const cover = (themeColor: string): Viewport => ({ viewportFit: "cover", themeColor });
/** A finished work that lives at its own address outside SCC; the guide links to it. */
export type ShortlistLink = Pick<ShortlistWork, "slug" | "title" | "description" | "date"> & { href: string };

/** A fixed sheet that may not be zoomed. */
const sheet = (themeColor: string): Viewport => ({ ...cover(themeColor), width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false });

export const shortlistWorks: readonly ShortlistWork[] = [
  { slug: "brain-rot", title: "뇌빼고 스크롤", description: "릴스를 넘길 때마다 뇌가 조금씩 썩어갑니다. 고개를 돌리면 뇌도 거울처럼 따라 돕니다.", from: "mobile/scroll-rot/brain/2", date: "2026-11-27", viewport: cover("#0f0d0d") },
  { slug: "christmas-tree", title: "Trump Christmas", description: "저커버그의 얼굴로만 쌓은 크리스마스 트리. 옆으로 끌어 돌리고, 릴스처럼 위아래로 넘기면 얼굴이 김정은, 트럼프, 일론 머스크로 변합니다.", from: "mobile/christmas-tree/2", date: "2026-11-27", viewport: cover("#000000") },
  { slug: "daechi-flyer", title: "AI 딸깍 입시학원", description: "한티역 입시학원 전단지. 올리고 싶은 영역을 꾹 누르고 있으면 수능 등급이 오르고, 수강료도 함께 오릅니다.", from: "mobile/daechi/flyer/1", date: "2026-11-27", viewport: sheet("#ffb300") },
  { slug: "left-right-kakao-talk", title: "극좌 극우 카톡", credit: "Soft Coding Club", description: "모바일을 왼쪽이나 오른쪽으로 기울일수록 모든 채팅방이 온건에서 강경, 극단으로 치닫습니다.", from: "mobile/left-right/kakao-talk/2", date: "2026-11-27" },
  { slug: "left-right-naver-news", title: "극좌 극우 뉴스", credit: "Soft Coding Club", description: "모바일을 기울일수록 뉴스가 편향 보도에서 사설, 선동, 광란으로 변하고 제목도 커집니다.", from: "mobile/left-right/naver-news/2", date: "2026-11-27" },
  { slug: "metro", title: "지하철 순간이동", description: "서울 지하철 노선도가 고무줄처럼 늘어납니다. 역을 잡아당기면 소요시간과 부동산이 함께 바뀝니다.", from: "mobile/metro/4", date: "2026-11-27", viewport: cover("#ffffff") },
  { slug: "money-ball", title: "MAGA", description: "트럼프와 빅테크 CEO 열다섯 명이 당구공입니다. 모바일을 기울이거나 흔들어 굴리고, 그들 사이 돈의 흐름을 보세요.", from: "mobile/pool/2", date: "2026-11-27", viewport: cover("#000000") },
  { slug: "plastic-dream", title: "플라스틱 드림 성형외과", description: "신사역 성형외과 광고의 얼굴이 당신입니다. 카메라를 켜고 원하는 부위를 꾹 누르면 수술비가 올라갑니다.", from: "mobile/face-trace/plastic-dream/2", date: "2026-11-27", viewport: sheet("#000000") },
  { slug: "politician", title: "우리들의 일그러진 영웅", credit: "Soft Coding Club", description: "박근혜, 문재인, 윤석열, 이재명의 얼굴이 화면 네 모서리에 있습니다. 손가락을 가운데로 가져가면 넷이 하나로 녹아듭니다.", from: "mobile/politician/2", date: "2026-11-27", viewport: cover("#14161e") },
  { slug: "politician-lie", title: "입만 열면 거짓말", credit: "Soft Coding Club", description: "앞 카메라가 거울이 됩니다. 입을 벌릴 때마다 입 안에서 역대 대통령이 한 명씩 나타납니다.", from: "mobile/face-trace/politician-lie/2", date: "2026-11-27" },
  { slug: "south-north-collage", title: "남북관계개선사업", credit: "Soft Coding Club", description: "MBC 뉴스데스크와 조선중앙TV가 하나의 방송이 됩니다. 모바일을 앞뒤로 기울이면 앵커와 화면이 남과 북 사이에서 섞입니다.", from: "mobile/south-north/tv-news/3", date: "2026-11-27", viewport: cover("#000000") },
];

export const shortlistLinks: readonly ShortlistLink[] = [
  { slug: "ddong-meong", title: "똥멍", description: "똥 싸는 시간을 멍때리는 시간으로. 닉네임을 넣고 콘텐츠를 하나 골라 4분 33초 동안 문장을 읽고 소리를 듣습니다.", href: "https://ddong-meong.vercel.app/", date: "2026-11-30" },
];
