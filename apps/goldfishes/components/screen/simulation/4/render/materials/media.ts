// 2D 이미지 (simulation/3; artist's note 1128 p.7 and p.17: "Bubbles can be much more pop-like: image texture? 2D
// texture, not 3D"; "… + camouflage (gradient-smoothing): GLSL"). The tries and what the artist said of each are in
// simulation/docs/3.md. This is the fifth's rendering, which the artist chose to keep over the sixth's flat one
// (2026-12-04: "이미지의 렌더링 방식과 필링이 이전이 더 나았다"), with the sixth's 놓는 방식.
//
// Nothing is drawn on a surface, as LSD's rule has it (acid.ts). The picture lies flat on the screen behind the
// thing, and the thing is a clear wet body that shows it:
//   - 렌즈: the surface's slope bends where the picture is read, so a face, a logo, a heart is seen as the way the
//     picture swims over it, with no outline drawn; flat places show the picture as it is;
//   - 숨: the surface swells and flows slowly, so the picture keeps moving on a thing that stands still;
//   - 광택: the room's light lies on it as on the other wet materials; no colour is laid over the picture;
//   - which picture is the model's doing (loop/media.ts): a bubble's picture is its face's, so it comes from the
//     neighbour that sends it the most and floods in from that side; a stroke's bubbles hold one;
//   - where bubbles reach into one another their pictures are one: each by how far its bubble reaches the point;
//   - 놓는 방식 — 버블마다 한 장: a picture fitted to each bubble. 같은 유행 무리에 한 장 (artist: "같은 부분
//     가리키는 버블들은 재질이 gigantic하게 inter-bubble로"): bubbles near one another that hold the same picture
//     are pieces of one copy of it, as large as the group (loop/media.ts, with the two ways tried before it).
//     전체에 한 장: one picture over the whole raft, that of the trend holding the most of it now;
//   - nothing changes at a line (artist: "경계간 blurry (GLSL 액체적 처리) 및 각 버블 이미지 바뀔 때 animation도 그런
//     blurry 처리"): where two bubbles' pictures share a point both are read out of focus, the more evenly they
//     share it, and a new picture comes in over a wide front along which both it and the old one go out of focus.
// Cost a pixel: up to nine texel fetches, one to six texture reads, four value-noise taps, one read of the room.
// Needs SHADING (hash, irradiance, filmic, toWorld, exposure, frame), surface.ts (Surface, screenAt,
// noise) and print.ts's `printMap` sampler, declared before it: the pictures are that unit's array while this is
// in use (render/assets.ts).

import { DATA_LAYER, DATA_SIDE, FIT_ORIGIN, FIT_STEPS, MEDIA_LIGHTS, MEDIA_SETS, MEDIA_SPANS, WHOLE_KEY } from "./media/layout";
import type { MaterialEntry } from "./surface";

// 빛 (mediaLight): the light on the pictures, a row of the material's own chips, so choosing one changes the light
// and nothing else. 광택 and 덩어리의 명암 scale the first, second and fourth.
//   0 현재 · 은은한 빛          — the room in the gloss far out of focus (0.7): no lamp is mirrored, only a soft light
//                                over the form; 광택 × 0.43, 덩어리의 명암 × 1.33.
//   1 이전 · simulation/3       — the room alone, nearly sharp (0.06). The opening.
//   2 개선 · 그림이 곧 빛 (거울)  — one light: the body is a mirror and the picture is its room. Each point shows
//                                what its slope turns it to (렌즈 × 2.4), so the picture gathers towards the rim and
//                                goes out of focus there; the rim falls dark and shows the body beside it
//                                (surface.ts neighbourAlong). No lamp, no gloss.
//   3 입체 · 소프트터치          — the form by shading alone, as mix.ts's soft-touch silicone: the room's even light
//                                turned towards the key, falling off towards the outline, a little wrapped past the
//                                terminator, one broad dull sheen (0.72). Each body has the room turned its own way.
// Why these four, what was tried before them and what the artist said of each: simulation/docs/4.md.

const defaults = {
  mediaSet: 0,
  // 같은 유행 무리에 한 장 as it opens (simulation/3: 0, 버블마다 한 장).
  mediaSpan: 1,
  mediaScale: 0.85,
  mediaLens: 0.4,
  mediaBreath: 0.5,
  mediaWave: 0.5,
  mediaLight: 1,
  mediaGloss: 0.7,
  mediaShade: 0.6,
  mediaFuse: 0.35,
  mediaBlur: 0.7,
  mediaFlood: 1.8,
  mediaSeep: 0.6,
  mediaNear: 2.2,
  mediaSeed: 0,
  // 그림 보정: all neutral, the picture as its file has it.
  mediaExposure: 0,
  mediaLift: 0,
  mediaContrast: 1,
  mediaSaturation: 1,
  mediaWarmth: 0,
  mediaHue: 0,
};

export const MEDIA_MATERIAL: MaterialEntry<typeof defaults> = {
  id: 11,
  family: "media",
  familyLabel: "2D 이미지",
  colourLabel: "바탕",
  glsl: /* glsl */ `
uniform float mediaLight;             // 빛: 0 a soft light, 1 simulation/3's (the room, sharp), 2 a mirror whose room is the picture, 3 soft-touch (form by shading)
uniform float mediaSpan;              // 놓는 방식: 0 a picture a bubble, 1 one over a group of near bubbles of a trend, 2 one over the raft
uniform float mediaScale;             // a picture's size over what it is fitted to
uniform float mediaLens;              // how far the surface's slope bends where the picture is read, over a radius
uniform float mediaBreath;            // how much the surface swells and flows
uniform float mediaWave;              // how fast
uniform float mediaGloss;             // the room's light on it
uniform float mediaShade;             // 0 the picture as it is … 1 lit and hollowed as a body
uniform float mediaFuse;              // how far bubbles' pictures run into one another, over a radius
uniform float mediaBlur;              // how far out of focus a shared point and a changing picture go
uniform float mediaExposure;          // 그림 보정: stops brighter or darker
uniform float mediaLift;              // how far the dark and middle tones are raised (white stays)
uniform float mediaContrast;          // about the middle grey; 1 as it is
uniform float mediaSaturation;        // 0 grey … 1 as it is … more
uniform float mediaWarmth;            // −1 cool … 1 warm
uniform float mediaHue;               // the hues turned, in turns of the colour circle
uniform float mediaSeep;              // 구역: how far its zone's picture seeps into a bubble that holds its picture alone

// A bubble's texel in the layers after the pictures, by its seed (media/layout.ts).
ivec2 mediaKey(float seed) {
  int key = clamp(int(floor(seed * ${DATA_SIDE * DATA_SIDE}.0)), 0, ${WHOLE_KEY - 1});
  return ivec2(key % ${DATA_SIDE}, key / ${DATA_SIDE});
}

// What is kept there: x a picture's layer, y the one it is leaving, z how far the new one has come in (0–1), w the
// direction it comes from (radians, screen y down).
vec4 mediaState(ivec2 key) {
  vec4 kept = texelFetch(printMap, ivec3(key, ${DATA_LAYER}), 0);
  return vec4(floor(kept.xy * 255.0 + 0.5), kept.z, kept.w * 6.2831853);
}

// Where a bubble's picture lies: its own disc, or the middle and radius of its group — the bubbles near it that
// hold the same picture (같은 유행 무리에 한 장).
vec3 mediaFit(ivec2 key, vec3 disc) {
  if (mediaSpan < 0.5) return disc;
  vec4 middle = floor(texelFetch(printMap, ivec3(key, ${DATA_LAYER + 1}), 0) * 255.0 + 0.5);
  vec2 size = floor(texelFetch(printMap, ivec3(key, ${DATA_LAYER + 2}), 0).xy * 255.0 + 0.5);
  float radius = (size.x * 256.0 + size.y) / ${FIT_STEPS}.0;
  if (radius < 0.5) return disc;
  return vec3(vec2(middle.x * 256.0 + middle.y, middle.z * 256.0 + middle.w) / ${FIT_STEPS}.0 - ${FIT_ORIGIN}.0, radius);
}

// 그림 보정: a picture as shown (display-encoded) corrected and returned as light. The hues turned about grey,
// saturation, contrast about the middle, the dark tones raised, the colour warmed or cooled, then the exposure.
vec3 mediaGrade(vec3 c) {
  if (mediaHue != 0.0) {
    float turn = mediaHue * 6.2831853;
    vec3 axis = vec3(0.57735027);
    c = c * cos(turn) + cross(axis, c) * sin(turn) + axis * dot(axis, c) * (1.0 - cos(turn));
  }
  c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, mediaSaturation);
  c = max((c - 0.5) * mediaContrast + 0.5, 0.0);
  c = pow(c, vec3(1.0 / (1.0 + mediaLift)));
  c *= vec3(1.0 + 0.25 * mediaWarmth, 1.0, 1.0 - 0.25 * mediaWarmth);
  return c * c * exp2(mediaExposure);
}

// The picture of a state at uv, out of focus by blur (0 sharp … 1). While a new one comes in it crosses from the
// side it came from over a wide, uneven, moving front, and along that front both pictures go out of focus: one
// melts into the other. rel: the point within what is being filled (−1…1 across it); at: on the screen.
vec3 mediaShown(vec4 state, vec2 rel, vec2 uv, vec2 gx, vec2 gy, vec2 at, float own, float blur) {
  float soften = exp2(5.0 * blur * mediaBlur);
  if (state.z >= 0.996 || state.y == state.x) return textureGrad(printMap, vec3(uv, state.x), gx * soften, gy * soften).rgb;
  vec2 from = vec2(cos(state.w), sin(state.w));
  float uneven = 0.6 * (noise(vec3(at * 0.02, time * 0.7 + own * 9.0)) - 0.5) + 0.25 * (noise(vec3(at * 0.07, time * 1.3)) - 0.5);
  float filled = smoothstep(-0.45, 0.45, dot(rel, from) + uneven - (1.9 - 3.8 * state.z));
  soften *= exp2(5.0 * mediaBlur * 4.0 * filled * (1.0 - filled));
  vec3 seen = filled > 0.001 ? textureGrad(printMap, vec3(uv, state.x), gx * soften, gy * soften).rgb : vec3(0.0);
  if (filled < 0.999) seen = mix(textureGrad(printMap, vec3(uv, state.y), gx * soften, gy * soften).rgb, seen, filled);
  return seen;
}

// A bubble's picture at a point of the screen (CSS px), upright, fitted to where it lies.
vec3 mediaIn(vec3 disc, float seed, ivec2 key, vec4 state, vec2 at, float blur) {
  vec3 fit = mediaFit(key, disc);
  float scale = 0.5 / (max(mediaScale, 0.05) * max(fit.z, 1.0));
  vec2 rel = (at - disc.xy) / max(disc.z, 1.0);
  vec3 seen = mediaShown(state, rel, 0.5 + (at - fit.xy) * scale, dFdx(at) * scale, dFdy(at) * scale, at, seed, blur);
  // 구역: a bubble alone (loop/media.ts). Its zone's picture, where the zone's own copy lies, comes in from its rim
  // over an uneven front, out of focus along it; its own picture stays at its middle.
  if (mediaSeep > 0.0 && mediaSpan > 0.5) {
    vec4 zone = floor(texelFetch(printMap, ivec3(key, ${DATA_LAYER + 4}), 0) * 255.0 + 0.5);
    float within = zone.w / 255.0 * mediaSeep;
    if (within > 0.02) {
      float uneven = 0.5 * (noise(vec3(at * 0.03, time * 0.4 + seed * 9.0)) - 0.5);
      float share = within * smoothstep(0.1, 0.9, length(rel) + uneven);
      float radius = (zone.x * 256.0 + zone.y) / ${FIT_STEPS}.0;
      if (share > 0.02 && radius >= 0.5) {
        vec4 middle = floor(texelFetch(printMap, ivec3(key, ${DATA_LAYER + 3}), 0) * 255.0 + 0.5);
        vec2 lies = vec2(middle.x * 256.0 + middle.y, middle.z * 256.0 + middle.w) / ${FIT_STEPS}.0 - ${FIT_ORIGIN}.0;
        float zoneScale = 0.5 / (max(mediaScale, 0.05) * radius);
        float soften = exp2(5.0 * mediaBlur * (blur + 2.0 * share * (1.0 - share)));
        seen = mix(seen, textureGrad(printMap, vec3(0.5 + (at - lies) * zoneScale, zone.z), dFdx(at) * zoneScale * soften, dFdy(at) * zoneScale * soften).rgb, share);
      }
    }
  }
  return seen;
}

// How much of a point of the screen is a bubble's: most at its centre, falling away past its rim. It depends on
// that bubble and the point alone, so every bubble that sums the same bubbles at a point gets the same picture.
float mediaReach(vec3 disc, vec2 at) {
  return 1.0 - length(at - disc.xy) / max(disc.z, 1.0);
}

vec3 mediaOf(Surface s) {
  // 숨: the surface swells and flows, slowly and at two sizes.
  Surface m = s;
  if (mediaBreath > 0.0) {
    vec3 here = vec3(s.q * 1.7 + s.seed * 7.0, time * mediaWave);
    vec2 swell = vec2(noise(here), noise(here + vec3(4.7, 1.3, 0.0))) - 0.5;
    swell += 0.4 * (vec2(noise(here * 3.1 + 2.0), noise(here * 3.1 + vec3(8.1, 5.5, 2.0))) - 0.5);
    m.nS = normalize(s.nS + vec3(s.qTurn * swell * mediaBreath * 0.9, 0.0));
    m.n = s.turn * toWorld(m.nS);
    m.facing = clamp(m.nS.z, 0.0, 1.0);
  }
  // 빛: how much gloss and shading, how far out of focus the room is in the gloss, and under 개선 the room turned
  // for this body, any way round the line of sight and tipped, by its seed.
  float gloss = mediaGloss;
  float shade = mediaShade;
  float rough = 0.06;
  bool mirror = mediaLight > 1.5 && mediaLight < 2.5;
  if (mediaLight < 0.5) { gloss *= 0.43; shade = min(1.0, shade * 1.33); rough = 0.7; }
  else if (mediaLight > 2.5) {
    rough = 0.72;
    float yaw = (hash(vec3(s.seed * 41.9, 6.7, 1.3)) - 0.5) * 6.2831853;
    float tip = (hash(vec3(s.seed * 23.1, 9.4, 7.7)) - 0.5) * 2.4;
    mat3 round = mat3(cos(yaw), sin(yaw), 0.0, -sin(yaw), cos(yaw), 0.0, 0.0, 0.0, 1.0);
    mat3 over = mat3(1.0, 0.0, 0.0, 0.0, cos(tip), sin(tip), 0.0, -sin(tip), cos(tip));
    m.turn = round * over * m.turn;
    m.n = m.turn * toWorld(m.nS);
  }
  // 렌즈: where the picture is read, bent by the slope.
  vec2 at = screenAt(s).xy + m.nS.xy * mediaLens * s.radius;
  // 거울: the picture is the room all round; a point shows what its slope turns it to, the more gathered the
  // steeper. sky: how far the surface faces the eye (0 at the rim, which turns away into the dark and its neighbours).
  vec3 mirrored = normalize(2.0 * m.nS.z * m.nS - vec3(0.0, 0.0, 1.0));
  float sky = smoothstep(0.0, 0.7, m.facing);
  if (mirror) at = screenAt(s).xy + m.nS.xy * mediaLens * 2.4 * s.radius;
  vec3 seen;
  if (mediaSpan > 1.5) {
    // 전체에 한 장: one picture over the field, as large as its shorter side.
    float side = max(min(frame.x, frame.y), 8.0) * max(mediaScale, 0.05);
    vec2 rel = (at - frame * 0.5) / (0.5 * side);
    seen = mediaShown(mediaState(ivec2(${WHOLE_KEY % DATA_SIDE}, ${Math.floor(WHOLE_KEY / DATA_SIDE)})), rel, 0.5 + 0.5 * rel, dFdx(at) / side, dFdy(at) / side, at, 0.37, 0.0);
  } else {
    ivec2 key = mediaKey(s.seed);
    float soft = max(mediaFuse, 0.01);
    float mine = mediaReach(s.disc, at);
    float most = mine;
    float theirs = -1e9;
    float others = -1e9;
    if (s.beside.z > 0.0) { theirs = mediaReach(s.beside.xyz, at); most = max(most, theirs); }
    if (s.beside2.z > 0.0) { others = mediaReach(s.beside2.xyz, at); most = max(most, others); }
    float w0 = exp((mine - most) / soft);
    float w1 = mediaFuse > 0.0 ? exp((theirs - most) / soft) : 0.0;
    float w2 = mediaFuse > 0.0 ? exp((others - most) / soft) : 0.0;
    // A share under a thirtieth is not read: it would cost a neighbour's whole picture for nothing seen.
    if (w1 <= 0.03) w1 = 0.0;
    if (w2 <= 0.03) w2 = 0.0;
    // Out of focus where the point is shared, the more evenly the more.
    float blur = smoothstep(0.0, 0.5, 1.0 - max(w0, max(w1, w2)) / (w0 + w1 + w2));
    // 거울: what is mirrored from far out, near the rim, is out of focus.
    if (mirror) blur = max(blur, 0.6 * (1.0 - sky));
    seen = mediaIn(s.disc, s.seed, key, mediaState(key), at, blur) * w0;
    if (w1 > 0.0) { ivec2 k1 = mediaKey(s.beside.w); seen += mediaIn(s.beside.xyz, s.beside.w, k1, mediaState(k1), at, blur) * w1; }
    if (w2 > 0.0) { ivec2 k2 = mediaKey(s.beside2.w); seen += mediaIn(s.beside2.xyz, s.beside2.w, k2, mediaState(k2), at, blur) * w2; }
    seen /= w0 + w1 + w2;
  }
  // The pictures are display-encoded; the room's light is linear.
  vec3 picture = mediaGrade(seen);
  if (mirror) {
    // One light: the picture. Towards the rim it falls dark, and shows the body beside this one, out of focus.
    float open = max(mix(1.0, s.occlusion, 0.85), 0.15);
    vec3 shown = picture * mix(0.28, 1.0, sky);
    vec3 hit = neighbourAlong(m);
    if (hit.z > 0.0) shown = mix(shown, radianceOf(textureLod(lastScene, hit.xy, 4.2).rgb), hit.z * (1.0 - 0.5 * sky));
    return filmic(shown * mix(0.6, 1.0, open) * exposure * 1.05);
  }
  float fresnel = pow(1.0 - m.facing, 5.0);
  float open = max(mix(1.0, s.occlusion, 0.85), 0.15);
  vec3 body = shade > 0.0 ? picture * mix(vec3(1.0), irradiance(m.o, m.n) * open, shade) : picture;
  if (mediaLight > 2.5) {
    // 입체 · 소프트터치: mix.ts's silicone, the picture in the place of its colour.
    float ndl = dot(m.n, normalize(keyAt - m.o));
    vec3 lit = irradiance(m.o, m.n) * mix(0.42, 1.08, smoothstep(-0.55, 0.85, ndl)) * mix(0.76, 1.0, smoothstep(0.05, 0.75, m.facing));
    float wrap = max((ndl + 0.45) / 1.45, 0.0) - max(ndl, 0.0);
    vec3 deep = picture * picture / max(max(picture.r, max(picture.g, picture.b)), 0.05);
    body = mix(picture, picture * lit * open + deep * keyStrength * 0.22 * wrap * open, min(1.0, shade * 1.67));
  }
  // The gloss: the room alone (simulation/3: surface.ts mirrorOf marches the last frame for the neighbouring bodies,
  // twelve fetches a pixel, measured 2026-12-04), or under 개선 the room and the neighbours, as 맥시멀 믹스 has it.
  vec3 sheen = vec3(0.0);
  if (gloss > 0.0) {
    vec3 room = envAt(m.o, m.turn * toWorld(mirrored), rough);
    sheen = room * (mediaLight > 2.5 ? 0.025 + 0.2 * fresnel : 0.04 + 0.96 * fresnel) * gloss * mix(0.5, 1.0, open);
  }
  return filmic((body * (1.0 - (mediaLight > 2.5 ? 0.0 : 0.5) * gloss * fresnel) + sheen) * exposure * 1.05);
}
`,
  call: "mediaOf",
  defaults,
  // 차오르는 시간, 그림, 섞기 and 무리로 묶는 거리 are read by the loop (loop/media.ts), not by the shader.
  controls: [
    { key: "mediaExposure", label: "그림 · 밝기 (노출, 0: 그대로)", min: -2, max: 2, step: 0.01 },
    { key: "mediaLift", label: "그림 · 환하게 (어두운 곳을 밝힘)", min: 0, max: 1.5, step: 0.01 },
    { key: "mediaContrast", label: "그림 · 대비 (1: 그대로)", min: 0.4, max: 2, step: 0.01 },
    { key: "mediaSaturation", label: "그림 · 채도 (1: 그대로)", min: 0, max: 2, step: 0.01 },
    { key: "mediaWarmth", label: "그림 · 색온도 (−: 차갑게, +: 따뜻하게)", min: -1, max: 1, step: 0.01 },
    { key: "mediaHue", label: "그림 · 색상 돌림", min: -0.5, max: 0.5, step: 0.005 },
    { key: "mediaFlood", label: "그림이 차오르는 시간 (초)", min: 0, max: 8, step: 0.05 },
    { key: "mediaLens", label: "렌즈 (굴곡이 그림을 휘는 정도)", min: 0, max: 1.5, step: 0.01 },
    { key: "mediaBreath", label: "숨 (표면의 일렁임)", min: 0, max: 2, step: 0.01 },
    { key: "mediaWave", label: "일렁임 빠르기", min: 0, max: 3, step: 0.01 },
    { key: "mediaGloss", label: "광택", min: 0, max: 1.5, step: 0.01 },
    { key: "mediaShade", label: "덩어리의 명암 (0: 그림 그대로)", min: 0, max: 1, step: 0.01 },
    { key: "mediaFuse", label: "녹는 폭 (버블 사이)", min: 0, max: 1.5, step: 0.01 },
    { key: "mediaBlur", label: "번짐 (경계와 바뀌는 그림의 흐림)", min: 0, max: 1, step: 0.01 },
    { key: "mediaSeep", label: "구역 (동떨어진 버블에 주변 무리의 그림이 스며드는 정도)", min: 0, max: 1, step: 0.01 },
    { key: "mediaNear", label: "무리로 묶는 거리 (클수록 조각이 적고 큼)", min: 1, max: 8, step: 0.1 },
    { key: "mediaScale", label: "그림 크기", min: 0.4, max: 4, step: 0.01 },
    { key: "mediaSeed", label: "섞기", min: 0, max: 20, step: 1 },
  ],
  choices: [
    { key: "mediaLight", label: "빛", options: MEDIA_LIGHTS },
    { key: "mediaSpan", label: "놓는 방식", options: MEDIA_SPANS },
    { key: "mediaSet", label: "그림", options: MEDIA_SETS },
  ],
looks: [{ id: "media", label: "2D 이미지", look: {} }],
};
