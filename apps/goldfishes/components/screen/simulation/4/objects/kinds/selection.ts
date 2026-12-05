// 선별 세트: about half of 기존 세트 (simulation/3's kinds), the ones that are one plump body. Left out, each looked
// at on a contact sheet beside its measures (study/kinds.ts: pieces, holes, share of its convex hull filled):
//   - in pieces: several separate parts (a spinner's strokes, bars, a wordmark's letters, a logo cut in segments);
//   - a ring or a line: a hole through the middle, or strokes thinner than a body (@, #, +, a magnifier, outlined marks);
//   - deeply hollowed: thin limbs or spikes reaching out of a small body (the humanoid, a starburst).
// Kept though they are a little hollow: glyphs and letters drawn as one thick tube (통화 기호 whole), a head with eyes.
// 유명인 얼굴 is kept whole (each is one head) and is not listed here. A kind that is off in 기존 세트 stays off.
// The measures and the sheets of 2026-12-05: simulation/docs/4.md.

export const SELECTED_KINDS: ReadonlySet<string> = new Set([
  // 테크 하이프: 3 of 8.
  "cloud", "gpu", "rocket",
  // SNS: 4 of 4.
  "heart", "like", "comment", "share",
  // 테크 로고: 6 of 14.
  "gemini", "deepseek", "apple", "tiktok", "bitcoin", "android",
  // 통화 기호: 8 of 8.
  "dollar", "euro", "pound", "yen", "won", "bitcoinSign", "rupee", "ruble",
  // 정보의 포장 (UI): 35 of 51.
  "uiBell", "uiHeart", "uiThumbUp", "uiThumbDown", "uiChatBubble", "uiBookmark", "uiVerified", "uiPlay", "uiMic",
  "uiCamera", "uiVideocam", "uiBatteryFull", "uiBatteryCharging", "uiLock", "uiSettings", "uiAirplane", "uiLocation",
  "uiHome", "uiToggle", "uiBag", "uiPriceTag", "uiShipping", "uiClock", "uiHourglass", "uiWarning", "uiInfo",
  "uiHelp", "uiCursor", "uiPointer", "uiGrab", "uiFolder", "uiImage", "uiCloud", "uiTrash", "uiSave",
  // 앱 아이콘: 36 of 102.
  "appSnapchat", "appPinterest", "appReddit", "appBluesky", "appTinder", "appMessenger", "appTelegram", "appDiscord",
  "appMessages", "appYoutube", "appTiktok", "appNetflix", "appSpotify", "appShazam", "appCrunchyroll", "appPaypal",
  "appVenmo", "appCashapp", "appWise", "appVinted", "appDoordash", "appDeliveroo", "appWaze", "appStrava",
  "appGmail", "appSafari", "appGemini", "appCopilot", "appDoubao", "appWechat", "appDouyin", "appNaver", "appSwiggy",
  "appShopee", "appRoblox", "appTwitch",
  // AI 스타트업: 31 of 81.
  "aiMistral", "aiDeepMind", "aiCrusoe", "aiHuggingFace", "aiOpenRouter", "aiNovita", "aiLlamaIndex", "aiCrewAi",
  "aiJina", "aiCursor", "aiLovable", "aiCline", "aiPika", "aiLuma", "aiRecraft", "aiSuno", "aiMonica", "aiKagi",
  "aiPi", "aiDeepL", "aiElevenX", "aiSiliconFlow", "aiHailuo", "aiKling", "aiPixVerse", "aiDoubao", "aiFirecrawl",
  "aiAssemblyAi", "aiDeepgram", "aiUnsloth", "aiMintlify",
  // AI 슬롭: 9 of 20.
  "slopHand", "slopHorse", "slopPufferPope", "slopTralalero", "slopLirili", "slopChimpanzini", "slopSpaghetti",
  "slopBunnies", "slopTrough",
]);
