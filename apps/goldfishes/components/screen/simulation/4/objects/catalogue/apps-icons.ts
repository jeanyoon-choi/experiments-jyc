// The app icons, one row each: its id, labels, source, the tile it is framed by and its glyph's parts (see apps.ts).

import {
  siAirbnb, siAlipay, siApplemusic, siApplepodcasts, siAppletv, siAppstore, siBaidu, siBereal, siBilibili, siBinance,
  siBluesky, siBookingdotcom, siCashapp, siClaude, siCrunchyroll, siDeliveroo, siDiscord, siDoordash, siDropbox,
  siDuolingo, siEbay, siEpicgames, siEtsy, siFacebook, siGmail, siGojek, siGoogle, siGooglecalendar, siGooglechrome,
  siGoogledrive, siGooglemaps, siGooglemeet, siGoogleplay, siGrab, siIfood, siImessage, siInstagram, siKakaotalk,
  siKlarna, siKuaishou, siLine, siLyft, siMcdonalds, siMeituan, siMessenger, siNaver, siNeteasecloudmusic, siNetflix,
  siNotion, siNubank, siPaypal, siPaytm, siPhonepe, siPicpay, siPinterest, siPlaystation, siReddit, siRevolut,
  siRobinhood, siRoblox, siSafari, siShazam, siShopee, siSignal, siSnapchat, siSoundcloud, siSpotify, siSteam,
  siStrava, siSwiggy, siTarget, siTelegram, siThreads, siTiktok, siTinder, siTripadvisor, siTwitch, siUber,
  siUbereats, siVenmo, siViber, siVinted, siWaze, siWebtoon, siWechat, siWhatsapp, siWise, siX, siXiaohongshu,
  siYoutube, siZhihu, siZomato,
} from "simple-icons";
import { LOBE_COPILOT, LOBE_DEEPSEEK, LOBE_DOUBAO, LOBE_GEMINI, LOBE_GROK, LOBE_KIMI, LOBE_OPENAI, LOBE_PERPLEXITY, LOBE_QWEN } from "./apps-paths.ts";
import { area, cutOut, drop, evenOdd, moved, pick, type Point, rect, type Shape, shape } from "./polygons.ts";

export type Part = { readonly d: Shape | string; readonly height?: number; readonly stroke?: number };

export type Icon = {
  readonly id: string;
  readonly label: string;
  readonly feed: string;
  readonly sub: string;
  readonly source: string;
  /** The tile's side in the glyph's units (a simple-icons mark is 24 wide), so the glyph's share of the tile is 24 / side. */
  readonly side: number;
  /** The tile's centre in the glyph's units. */
  readonly at?: Point;
  readonly parts: readonly Part[];
};

const si = (icon: { path: string }) => shape(icon.path);
const of = (slug: string) => `simple-icons ${slug} (CC0 data; mark © its owner)`;
const lobe = (name: string) => `@lobehub/icons-static-svg ${name}.svg (MIT; mark © its owner)`;
/** A glyph of one part. */
const mono = (s: Shape | string): Part[] => [{ d: s }];

// TikTok's note: the note over its two offset prints (as moulded plates, they stack).
const TIKTOK = si(siTiktok);
const tiktokNote: Part[] = [
  { d: moved(TIKTOK, -0.55, -0.45), height: 0.03 },
  { d: moved(TIKTOK, 0.55, 0.45), height: 0.03 },
  { d: TIKTOK, height: 0.035 },
];

// Facebook's f, cut out of its circle and run off the tile's bottom edge as the 2023 app icon has it.
const FACEBOOK_F = (() => {
  const f = cutOut(si(siFacebook));
  const foot = f.flat().filter(([, y]) => y > 19 && y < 22);
  const left = Math.min(...foot.map(([x]) => x));
  const right = Math.max(...foot.map(([x]) => x));
  const turn = Math.sign(area(f[0]!));
  const stem = rect(left, 21, right, 23.7);
  return [...f, Math.sign(area(stem)) === turn ? stem : [...stem].reverse()];
})();

// Gmail's M, Google's G and Gemini's spark: each one moulding.
const gmail = mono(si(siGmail));
const google = mono(si(siGoogle));
const gemini = mono(evenOdd(shape(LOBE_GEMINI[0]!)));

const DRIVE = si(siGoogledrive);
const MEET = si(siGooglemeet);
const CAL = si(siGooglecalendar);
const PLAY = si(siGoogleplay);
const MAPS = si(siGooglemaps);
const CHROME = si(siGooglechrome);
const EBAY = si(siEbay);
const PAYTM = si(siPaytm);
const UBEREATS = si(siUbereats);
const WAZE = si(siWaze);
const NETFLIX = si(siNetflix);
const SNAPCHAT = si(siSnapchat);
const VENMO = si(siVenmo);

const SNS = "SNS";
const CHAT = "메신저";
const MEDIA = "영상·음악";
const MONEY = "결제·금융";
const SHOP = "쇼핑·배달";
const MOVE = "생활·이동";
const GOOGLE = "구글";
const APPLE = "애플·생산성";
const AI = "AI";
const CHINA = "중국";
const KOREA = "한국·일본";
const SOUTH = "인도·동남아";
const GAMES = "게임";

export const ICONS: Icon[] = [
  // SNS
  {
    id: "appInstagram", label: "인스타그램", feed: "Instagram", sub: SNS, source: of("instagram"), side: 37,
    parts: mono(si(siInstagram)),
  },
  { id: "appFacebook", label: "페이스북", feed: "Facebook", sub: SNS, source: of("facebook"), side: 24, parts: mono(FACEBOOK_F) },
  { id: "appThreads", label: "스레드", feed: "Threads", sub: SNS, source: of("threads"), side: 40, parts: mono(si(siThreads)) },
  { id: "appX", label: "X", feed: "X", sub: SNS, source: of("x"), side: 44, parts: mono(si(siX)) },
  {
    id: "appSnapchat", label: "스냅챗", feed: "Snapchat", sub: SNS, source: of("snapchat"), side: 34,
    parts: [{ d: SNAPCHAT }, { d: siSnapchat.path, stroke: 0.9, height: 0 }],
  },
  { id: "appPinterest", label: "핀터레스트", feed: "Pinterest", sub: SNS, source: of("pinterest"), side: 31, parts: mono(si(siPinterest)) },
  { id: "appReddit", label: "레딧", feed: "Reddit", sub: SNS, source: of("reddit"), side: 27, parts: mono(drop(si(siReddit), 0)) },
  { id: "appBluesky", label: "블루스카이", feed: "Bluesky", sub: SNS, source: of("bluesky"), side: 40, parts: mono(si(siBluesky)) },
  { id: "appBereal", label: "비리얼", feed: "BeReal", sub: SNS, source: of("bereal"), side: 30, parts: mono(si(siBereal)) },
  {
    id: "appTinder", label: "틴더", feed: "Tinder", sub: SNS, source: of("tinder"), side: 40,
    parts: mono(si(siTinder)),
  },

  // 메신저
  { id: "appWhatsapp", label: "왓츠앱", feed: "WhatsApp", sub: CHAT, source: of("whatsapp"), side: 34, parts: mono(si(siWhatsapp)) },
  {
    id: "appMessenger", label: "메신저", feed: "Messenger", sub: CHAT, source: of("messenger"), side: 33,
    parts: mono(si(siMessenger)),
  },
  { id: "appTelegram", label: "텔레그램", feed: "Telegram", sub: CHAT, source: of("telegram"), side: 24, parts: mono(pick(si(siTelegram), 1)) },
  { id: "appDiscord", label: "디스코드", feed: "Discord", sub: CHAT, source: of("discord"), side: 37, parts: mono(si(siDiscord)) },
  { id: "appSignal", label: "시그널", feed: "Signal", sub: CHAT, source: of("signal"), side: 36, parts: mono(si(siSignal)) },
  { id: "appViber", label: "바이버", feed: "Viber", sub: CHAT, source: of("viber"), side: 34, parts: mono(si(siViber)) },
  { id: "appMessages", label: "메시지", feed: "iMessage", sub: CHAT, source: of("imessage"), side: 24, parts: mono(pick(si(siImessage), 1)) },

  // 영상·음악
  { id: "appYoutube", label: "유튜브", feed: "YouTube", sub: MEDIA, source: of("youtube"), side: 33, parts: mono(si(siYoutube)) },
  { id: "appTiktok", label: "틱톡", feed: "TikTok", sub: MEDIA, source: of("tiktok"), side: 40, parts: tiktokNote },
  {
    id: "appNetflix", label: "넷플릭스", feed: "Netflix", sub: MEDIA, source: of("netflix"), side: 40,
    // The N's two legs, and the ribbon folded over them.
    parts: [{ d: pick(NETFLIX, 1, 2) }, { d: pick(NETFLIX, 0) }],
  },
  { id: "appSpotify", label: "스포티파이", feed: "Spotify", sub: MEDIA, source: of("spotify"), side: 36, parts: mono(si(siSpotify)) },
  {
    id: "appAppleMusic", label: "Apple Music", feed: "Apple Music", sub: MEDIA, source: of("applemusic"), side: 24,
    parts: mono(pick(si(siApplemusic), 1)),
  },
  { id: "appSoundcloud", label: "사운드클라우드", feed: "SoundCloud", sub: MEDIA, source: of("soundcloud"), side: 33, parts: mono(si(siSoundcloud)) },
  { id: "appShazam", label: "샤잠", feed: "Shazam", sub: MEDIA, source: of("shazam"), side: 24, parts: mono(pick(si(siShazam), 1, 2)) },
  { id: "appAppleTv", label: "Apple TV", feed: "Apple TV", sub: MEDIA, source: of("appletv"), side: 38, parts: mono(si(siAppletv)) },
  { id: "appPodcasts", label: "팟캐스트", feed: "Podcasts", sub: MEDIA, source: of("applepodcasts"), side: 24, parts: mono(drop(si(siApplepodcasts), 0)) },
  { id: "appCrunchyroll", label: "크런치롤", feed: "Crunchyroll", sub: MEDIA, source: of("crunchyroll"), side: 36, parts: mono(si(siCrunchyroll)) },

  // 결제·금융
  {
    id: "appPaypal", label: "페이팔", feed: "PayPal", sub: MONEY, source: of("paypal"), side: 30,
    parts: [{ d: pick(si(siPaypal), 0) }, { d: pick(si(siPaypal), 1) }, { d: pick(si(siPaypal), 2), height: 0 }],
  },
  // Venmo's icon is its wordmark's v alone.
  { id: "appVenmo", label: "벤모", feed: "Venmo", sub: MONEY, source: of("venmo"), side: 8.4, at: [2.1, 11.95], parts: mono(pick(VENMO, 6)) },
  { id: "appCashapp", label: "캐시앱", feed: "Cash App", sub: MONEY, source: of("cashapp"), side: 24, parts: mono(pick(si(siCashapp), 1)) },
  { id: "appRevolut", label: "레볼루트", feed: "Revolut", sub: MONEY, source: of("revolut"), side: 38, parts: mono(si(siRevolut)) },
  { id: "appKlarna", label: "클라르나", feed: "Klarna", sub: MONEY, source: of("klarna"), side: 40, parts: mono(si(siKlarna)) },
  { id: "appWise", label: "와이즈", feed: "Wise", sub: MONEY, source: of("wise"), side: 38, parts: mono(si(siWise)) },
  { id: "appNubank", label: "누뱅크", feed: "Nubank", sub: MONEY, source: of("nubank"), side: 38, parts: mono(si(siNubank)) },
  { id: "appPicpay", label: "픽페이", feed: "PicPay", sub: MONEY, source: of("picpay"), side: 34, parts: mono(si(siPicpay)) },
  { id: "appBinance", label: "바이낸스", feed: "Binance", sub: MONEY, source: of("binance"), side: 38, parts: mono(si(siBinance)) },
  { id: "appRobinhood", label: "로빈후드", feed: "Robinhood", sub: MONEY, source: of("robinhood"), side: 38, parts: mono(si(siRobinhood)) },

  // 쇼핑·배달
  {
    id: "appEbay", label: "이베이", feed: "eBay", sub: SHOP, source: of("ebay"), side: 30,
    parts: mono(EBAY),
  },
  { id: "appEtsy", label: "엣시", feed: "Etsy", sub: SHOP, source: of("etsy"), side: 40, parts: mono(si(siEtsy)) },
  { id: "appTarget", label: "타깃", feed: "Target", sub: SHOP, source: of("target"), side: 32, parts: mono(si(siTarget)) },
  { id: "appVinted", label: "빈티드", feed: "Vinted", sub: SHOP, source: of("vinted"), side: 36, parts: mono(si(siVinted)) },
  { id: "appMcdonalds", label: "맥도날드", feed: "McDonald's", sub: SHOP, source: of("mcdonalds"), side: 34, parts: mono(si(siMcdonalds)) },
  { id: "appDoordash", label: "도어대시", feed: "DoorDash", sub: SHOP, source: of("doordash"), side: 38, parts: mono(si(siDoordash)) },
  {
    id: "appUberEats", label: "우버이츠", feed: "Uber Eats", sub: SHOP, source: of("ubereats"), side: 30,
    parts: [{ d: pick(UBEREATS, 0, 1, 2, 3, 4, 5) }, { d: drop(UBEREATS, 0, 1, 2, 3, 4, 5) }],
  },
  { id: "appDeliveroo", label: "딜리버루", feed: "Deliveroo", sub: SHOP, source: of("deliveroo"), side: 36, parts: mono(si(siDeliveroo)) },
  { id: "appIfood", label: "아이푸드", feed: "iFood", sub: SHOP, source: of("ifood"), side: 33, parts: mono(si(siIfood)) },

  // 생활·이동
  { id: "appUber", label: "우버", feed: "Uber", sub: MOVE, source: of("uber"), side: 32, parts: mono(si(siUber)) },
  { id: "appLyft", label: "리프트", feed: "Lyft", sub: MOVE, source: of("lyft"), side: 38, parts: mono(si(siLyft)) },
  { id: "appAirbnb", label: "에어비앤비", feed: "Airbnb", sub: MOVE, source: of("airbnb"), side: 40, parts: mono(si(siAirbnb)) },
  {
    id: "appBooking", label: "부킹닷컴", feed: "Booking.com", sub: MOVE, source: of("bookingdotcom"), side: 24,
    parts: [{ d: pick(si(siBookingdotcom), 1, 2, 3) }, { d: pick(si(siBookingdotcom), 4) }],
  },
  {
    id: "appWaze", label: "웨이즈", feed: "Waze", sub: MOVE, source: of("waze"), side: 32,
    // The white body, and its outline, eyes and smile standing proud of it.
    parts: [{ d: pick(WAZE, 1) }, { d: WAZE }],
  },
  { id: "appStrava", label: "스트라바", feed: "Strava", sub: MOVE, source: of("strava"), side: 38, parts: mono(si(siStrava)) },
  { id: "appDuolingo", label: "듀오링고", feed: "Duolingo", sub: MOVE, source: of("duolingo"), side: 32, parts: mono(si(siDuolingo)) },
  { id: "appTripadvisor", label: "트립어드바이저", feed: "Tripadvisor", sub: MOVE, source: of("tripadvisor"), side: 32, parts: mono(si(siTripadvisor)) },

  // 구글
  { id: "appGoogle", label: "구글", feed: "Google", sub: GOOGLE, source: of("google"), side: 39, parts: google },
  {
    id: "appChrome", label: "크롬", feed: "Chrome", sub: GOOGLE, source: of("googlechrome"), side: 30,
    parts: [
      { d: pick(CHROME, 0) },
      { d: pick(CHROME, 1) },
      { d: pick(CHROME, 2) },
      { d: pick(CHROME, 3) },
    ],
  },
  { id: "appGmail", label: "지메일", feed: "Gmail", sub: GOOGLE, source: of("gmail"), side: 32, parts: gmail },
  {
    id: "appMaps", label: "구글 지도", feed: "Google Maps", sub: GOOGLE, source: of("googlemaps"), side: 33,
    parts: [
      { d: pick(MAPS, 0) },
      { d: pick(MAPS, 1) },
      { d: pick(MAPS, 2) },
      { d: pick(MAPS, 3) },
      { d: pick(MAPS, 4) },
    ],
  },
  {
    id: "appDrive", label: "구글 드라이브", feed: "Google Drive", sub: GOOGLE, source: of("googledrive"), side: 31,
    parts: [
      { d: pick(DRIVE, 0) },
      { d: pick(DRIVE, 1) },
      { d: pick(DRIVE, 2) },
    ],
  },
  {
    id: "appMeet", label: "구글 미트", feed: "Google Meet", sub: GOOGLE, source: of("googlemeet"), side: 32,
    parts: [
      { d: pick(MEET, 0) },
      { d: pick(MEET, 1) },
      { d: pick(MEET, 2) },
      { d: pick(MEET, 3) },
      { d: pick(MEET, 4) },
      { d: pick(MEET, 5) },
    ],
  },
  {
    id: "appCalendar", label: "구글 캘린더", feed: "Google Calendar", sub: GOOGLE, source: of("googlecalendar"), side: 31,
    parts: [
      { d: pick(CAL, 0) },
      { d: pick(CAL, 1) },
      { d: pick(CAL, 2, 3, 4) },
      { d: pick(CAL, 5) },
      { d: pick(CAL, 6) },
      { d: pick(CAL, 7) },
    ],
  },
  {
    id: "appPlay", label: "구글 플레이", feed: "Google Play", sub: GOOGLE, source: of("googleplay"), side: 32,
    parts: [
      { d: pick(PLAY, 0) },
      { d: pick(PLAY, 1) },
      { d: pick(PLAY, 2) },
      { d: pick(PLAY, 3) },
    ],
  },

  // 애플·생산성
  { id: "appAppStore", label: "App Store", feed: "App Store", sub: APPLE, source: of("appstore"), side: 40, parts: mono(si(siAppstore)) },
  {
    id: "appSafari", label: "사파리", feed: "Safari", sub: APPLE, source: of("safari"), side: 28,
    parts: mono(si(siSafari)),
  },
  { id: "appNotion", label: "노션", feed: "Notion", sub: APPLE, source: of("notion"), side: 32, parts: mono(si(siNotion)) },
  { id: "appDropbox", label: "드롭박스", feed: "Dropbox", sub: APPLE, source: of("dropbox"), side: 38, parts: mono(si(siDropbox)) },

  // AI
  { id: "appChatgpt", label: "ChatGPT", feed: "ChatGPT", sub: AI, source: lobe("openai"), side: 36, parts: mono(evenOdd(shape(LOBE_OPENAI))) },
  { id: "appGemini", label: "제미나이", feed: "Gemini", sub: AI, source: lobe("gemini-color"), side: 32, parts: gemini },
  { id: "appClaude", label: "클로드", feed: "Claude", sub: AI, source: of("claude"), side: 36, parts: mono(si(siClaude)) },
  { id: "appPerplexity", label: "퍼플렉시티", feed: "Perplexity", sub: AI, source: lobe("perplexity-color"), side: 36, parts: mono(evenOdd(shape(LOBE_PERPLEXITY))) },
  { id: "appDeepseek", label: "딥시크", feed: "DeepSeek", sub: AI, source: lobe("deepseek-color"), side: 32, parts: mono(evenOdd(shape(LOBE_DEEPSEEK))) },
  { id: "appGrok", label: "그록", feed: "Grok", sub: AI, source: lobe("grok"), side: 38, parts: mono(evenOdd(shape(LOBE_GROK))) },
  {
    id: "appCopilot", label: "코파일럿", feed: "Copilot", sub: AI, source: lobe("copilot-color"), side: 32,
    parts: [
      { d: shape(LOBE_COPILOT[0]!) },
      { d: shape(LOBE_COPILOT[1]!) },
    ],
  },
  {
    id: "appDoubao", label: "더우바오", feed: "Doubao", sub: AI, source: lobe("doubao-color"), side: 32,
    parts: [
      { d: shape(LOBE_DOUBAO[2]!) },
      { d: shape(LOBE_DOUBAO[0]!) },
      { d: shape(LOBE_DOUBAO[3]!) },
      { d: shape(LOBE_DOUBAO[1]!) },
    ],
  },
  {
    id: "appKimi", label: "키미", feed: "Kimi", sub: AI, source: lobe("kimi-color"), side: 34,
    parts: [{ d: shape(LOBE_KIMI[1]!) }, { d: shape(LOBE_KIMI[0]!) }],
  },
  { id: "appQwen", label: "큐원", feed: "Qwen", sub: AI, source: lobe("qwen-color"), side: 32, parts: mono(shape(LOBE_QWEN)) },

  // 중국
  { id: "appWechat", label: "위챗", feed: "WeChat", sub: CHINA, source: of("wechat"), side: 33, parts: mono(si(siWechat)) },
  { id: "appAlipay", label: "알리페이", feed: "Alipay", sub: CHINA, source: of("alipay"), side: 24.6, parts: mono(cutOut(si(siAlipay))) },
  { id: "appDouyin", label: "더우인", feed: "Douyin", sub: CHINA, source: of("tiktok"), side: 40, parts: tiktokNote },
  { id: "appMeituan", label: "메이퇀", feed: "Meituan", sub: CHINA, source: of("meituan"), side: 24, parts: mono(drop(si(siMeituan), 0)) },
  { id: "appXiaohongshu", label: "샤오홍슈", feed: "Xiaohongshu", sub: CHINA, source: of("xiaohongshu"), side: 31, parts: mono(si(siXiaohongshu)) },
  { id: "appBilibili", label: "빌리빌리", feed: "Bilibili", sub: CHINA, source: of("bilibili"), side: 34, parts: mono(si(siBilibili)) },
  { id: "appKuaishou", label: "콰이쇼우", feed: "Kuaishou", sub: CHINA, source: of("kuaishou"), side: 34, parts: mono(si(siKuaishou)) },
  { id: "appZhihu", label: "즈후", feed: "Zhihu", sub: CHINA, source: of("zhihu"), side: 24, parts: mono(drop(si(siZhihu), 0)) },
  { id: "appBaidu", label: "바이두", feed: "Baidu", sub: CHINA, source: of("baidu"), side: 32, parts: mono(si(siBaidu)) },
  { id: "appNeteaseMusic", label: "왕이윈뮤직", feed: "NetEase Cloud Music", sub: CHINA, source: of("neteasecloudmusic"), side: 24, parts: mono(drop(si(siNeteasecloudmusic), 2)) },

  // 한국·일본
  { id: "appKakaotalk", label: "카카오톡", feed: "KakaoTalk", sub: KOREA, source: of("kakaotalk"), side: 24, parts: mono(evenOdd(drop(si(siKakaotalk), 0))) },
  { id: "appNaver", label: "네이버", feed: "Naver", sub: KOREA, source: of("naver"), side: 50, parts: mono(si(siNaver)) },
  { id: "appLine", label: "라인", feed: "LINE", sub: KOREA, source: of("line"), side: 30, parts: mono(si(siLine)) },
  { id: "appWebtoon", label: "웹툰", feed: "WEBTOON", sub: KOREA, source: of("webtoon"), side: 30, parts: mono(si(siWebtoon)) },

  // 인도·동남아
  { id: "appPhonepe", label: "폰페", feed: "PhonePe", sub: SOUTH, source: of("phonepe"), side: 24, parts: mono(pick(si(siPhonepe), 2, 0)) },
  {
    id: "appPaytm", label: "페이티엠", feed: "Paytm", sub: SOUTH, source: of("paytm"), side: 30,
    parts: [{ d: drop(PAYTM, 0, 1) }, { d: pick(PAYTM, 0, 1) }],
  },
  { id: "appSwiggy", label: "스위기", feed: "Swiggy", sub: SOUTH, source: of("swiggy"), side: 38, parts: mono(si(siSwiggy)) },
  { id: "appZomato", label: "조마토", feed: "Zomato", sub: SOUTH, source: of("zomato"), side: 30, parts: mono(si(siZomato)) },
  { id: "appGrab", label: "그랩", feed: "Grab", sub: SOUTH, source: of("grab"), side: 30, parts: mono(si(siGrab)) },
  { id: "appGojek", label: "고젝", feed: "Gojek", sub: SOUTH, source: of("gojek"), side: 36, parts: mono(si(siGojek)) },
  { id: "appShopee", label: "쇼피", feed: "Shopee", sub: SOUTH, source: of("shopee"), side: 38, parts: mono(si(siShopee)) },

  // 게임
  { id: "appRoblox", label: "로블록스", feed: "Roblox", sub: GAMES, source: of("roblox"), side: 34, parts: mono(si(siRoblox)) },
  { id: "appSteam", label: "스팀", feed: "Steam", sub: GAMES, source: of("steam"), side: 30, parts: mono(si(siSteam)) },
  { id: "appPlaystation", label: "플레이스테이션", feed: "PlayStation", sub: GAMES, source: of("playstation"), side: 36, parts: mono(si(siPlaystation)) },
  { id: "appEpicGames", label: "에픽게임즈", feed: "Epic Games", sub: GAMES, source: of("epicgames"), side: 34, parts: mono(si(siEpicgames)) },
  { id: "appTwitch", label: "트위치", feed: "Twitch", sub: GAMES, source: of("twitch"), side: 34, parts: mono(evenOdd(pick(si(siTwitch), 3, 0, 1))) },
];
