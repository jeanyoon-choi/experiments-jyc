// What a surface sees of the raft round it, read from the last frame (lastScene: foam.ts keeps it at half size).
// Needs SHADING (frame, screenOf, toWorld, envAt, exposure, crease, neighbourReflection) and the Surface struct.

import { float, HEIGHT_STEPS } from "../../units";

/** The last frame and how it is read: a point's height and body (lastBody, lastBodySmooth), a shown colour's light (radianceOf). */
export const LAST_FRAME = /* glsl */ `
// 이웃 반사 · 맞닿은 틈 (user, 2026-11-17): the raft as it was drawn last frame, at half size, so a surface can see
// what stands round it: rgb as shown (blurred in its mips), a its height in eighths of a CSS px plus its body's id
// (read unfiltered). One frame late; nothing in the raft moves far in a frame.
uniform sampler2D lastScene;

vec3 screenAt(Surface s) {
  vec3 at = screenOf(s.o);
  at.xy += frame * 0.5;
  return at;
}

vec2 lastUv(vec2 p) {
  return vec2(p.x / frame.x, 1.0 - p.y / frame.y);
}

// What stood at a point of the screen (CSS px): x its height, y its body's id (0: the ground).
vec2 lastBody(vec2 p) {
  ivec2 cells = textureSize(lastScene, 0);
  float kept = texelFetch(lastScene, clamp(ivec2(lastUv(p) * vec2(cells)), ivec2(0), cells - 1), 0).a;
  return vec2(floor(kept) * ${float(1 / HEIGHT_STEPS)}, fract(kept));
}

// The same between the last frame's cells (its height from the four round the point, its body the nearest's), where
// a step of a cell would show: on the surface a reflection lands on.
vec2 lastBodySmooth(vec2 p) {
  ivec2 cells = textureSize(lastScene, 0);
  vec2 g = lastUv(p) * vec2(cells) - 0.5;
  ivec2 corner = ivec2(floor(g));
  vec2 f = g - vec2(corner);
  ivec2 limit = cells - 1;
  float a = texelFetch(lastScene, clamp(corner, ivec2(0), limit), 0).a;
  float b = texelFetch(lastScene, clamp(corner + ivec2(1, 0), ivec2(0), limit), 0).a;
  float c = texelFetch(lastScene, clamp(corner + ivec2(0, 1), ivec2(0), limit), 0).a;
  float d = texelFetch(lastScene, clamp(corner + ivec2(1, 1), ivec2(0), limit), 0).a;
  float nearest = f.x < 0.5 ? (f.y < 0.5 ? a : c) : (f.y < 0.5 ? b : d);
  return vec2(mix(mix(floor(a), floor(b), f.x), mix(floor(c), floor(d), f.x), f.y) * ${float(1 / HEIGHT_STEPS)}, fract(nearest));
}

// The light a shown colour was (filmic's inverse, at about the exposure the materials show with).
vec3 radianceOf(vec3 shown) {
  vec3 y = min(shown, vec3(0.97));
  vec3 a = 2.51 - 2.43 * y;
  vec3 b = 0.03 - 0.59 * y;
  return (-b + sqrt(b * b + 0.56 * a * y)) / (2.0 * a) / (1.15 * exposure);
}
`;

/** neighbourAlong: where a surface's mirrored ray first meets another body, marched over the last frame's heights. */
export const NEIGHBOUR_TRACE = /* glsl */ `
// Where the mirrored ray first meets another body of the raft: xy where on the last frame, z how surely (0: it meets
// none, and the room shows). Marched over the last frame's heights (every body is solid down to the ground) in
// seven widening steps, then halved five times onto the surface it meets. Once a pixel.
vec3 neighbourHit = vec3(0.0);
bool neighbourTraced = false;
vec3 neighbourAlong(Surface s) {
  if (neighbourTraced) return neighbourHit;
  neighbourTraced = true;
  vec3 d = normalize(2.0 * s.nS.z * s.nS - vec3(0.0, 0.0, 1.0));
  float run = length(d.xy);
  // Straight back at the camera: nothing of the raft lies that way.
  if (neighbourReflection <= 0.0 || run < 0.2) return neighbourHit;
  vec3 from = screenAt(s);
  vec3 along = d / run;
  float reach = clamp(1.6 * s.radius, 40.0, 0.35 * length(frame));
  float before = 0.0;
  float found = -1.0;
  for (int i = 1; i <= 7; i += 1) {
    float t = reach * float(i * i) / 49.0;
    vec3 at = from + along * t;
    if (at.z < 0.0 || any(lessThan(at.xy, vec2(0.0))) || any(greaterThan(at.xy, frame))) break;
    vec2 there = lastBody(at.xy);
    // Its own body is passed over: seen from above, a flank's reflection leaves along the flank itself, and the
    // last frame's heights are not fine enough to tell that from running into it.
    if (there.x > at.z + 1.0 && abs(there.y - s.body) >= 0.002) {
      found = t;
      break;
    }
    before = t;
  }
  if (found < 0.0) return neighbourHit;
  for (int i = 0; i < 5; i += 1) {
    float middle = 0.5 * (before + found);
    vec3 at = from + along * middle;
    vec2 there = lastBodySmooth(at.xy);
    if (there.x > at.z + 1.0 && abs(there.y - s.body) >= 0.002) found = middle;
    else before = middle;
  }
  vec3 at = from + along * found;
  // Strongest where the two touch and gone by its reach (what lies further is the room's to show), and at the
  // frame's edge, so the room takes over without a line.
  vec2 border = min(at.xy, frame - at.xy);
  float sure = (1.0 - smoothstep(0.1, 1.0, found / reach)) * smoothstep(0.0, 24.0, min(border.x, border.y));
  // A ray that only clips the other — its top, or its side — fades out, so what is mirrored has no cut edge: how
  // far the body stands over the ray a little further on, to either side of it.
  float further = 5.0 + 0.2 * found;
  vec3 beyond = at + along * further;
  vec2 aside = vec2(-along.y, along.x) * further;
  float inside = 0.0;
  inside += smoothstep(0.0, 0.6 * further, lastBody(beyond.xy + aside).x - beyond.z);
  inside += smoothstep(0.0, 0.6 * further, lastBody(beyond.xy - aside).x - beyond.z);
  inside += smoothstep(0.0, 0.6 * further, lastBody(at.xy + 1.5 * aside).x - at.z + 0.3 * further);
  inside += smoothstep(0.0, 0.6 * further, lastBody(at.xy - 1.5 * aside).x - at.z + 0.3 * further);
  sure *= inside * 0.25;
  // And one that lands on the other's foot, where it meets the ground: the ground's own reflection is beside it.
  sure *= smoothstep(0.0, 8.0, at.z);
  neighbourHit = vec3(lastUv(at.xy), sure * neighbourReflection);
  return neighbourHit;
}
`;

/** joinNeighbours (맞닿은 틈): the normal leant and the light dimmed where another body stands beside the surface. */
export const JOIN_NEIGHBOURS = /* glsl */ `
// 맞닿은 틈, between bodies: where another body stands in this surface beside it, the two are joined as a fillet
// joins them — the normal leans over towards the other's, so highlights bend into the join instead of being cut by
// it, and less light reaches down into it. Eight heights of the last frame round the point, on two rings.
void joinNeighbours(inout Surface s) {
  if (crease <= 0.0) return;
  vec3 from = screenAt(s);
  float width = clamp(0.06 * s.radius, 2.0, 12.0) * mix(0.5, 1.6, crease);
  vec2 slope = -s.nS.xy / max(s.nS.z, 0.25);
  vec2 lean = vec2(0.0);
  float shade = 0.0;
  for (int i = 0; i < 8; i += 1) {
    float ring = i < 4 ? 1.0 : 0.5;
    float angle = (float(i) + (i < 4 ? 0.0 : 0.5)) * 1.5707963;
    vec2 dir = vec2(cos(angle), sin(angle));
    vec2 off = dir * width * ring;
    vec2 there = lastBody(from.xy + off);
    if (there.y <= 0.0 || abs(there.y - s.body) < 0.002) continue;
    // How far it stands above this surface carried on to there.
    float above = there.x - (from.z + dot(slope, off));
    float k = smoothstep(0.0, width * ring, above) * (i < 4 ? 0.5 : 1.0);
    shade += k;
    // A body far above is in front, not joined: it shades, and leans nothing.
    lean -= dir * k * (1.0 - smoothstep(2.0 * width, 6.0 * width, above));
  }
  if (shade <= 0.0) return;
  vec3 n = normalize(s.nS + vec3(lean * 0.5 * crease, 0.0));
  s.nS = n;
  s.n = s.turn * toWorld(n);
  s.facing = clamp(n.z, 0.0, 1.0);
  s.occlusion *= 1.0 - (0.25 + 0.5 * crease) * min(shade / 3.0, 1.0);
}
`;

/** mirrorOf: what a surface mirrors, the room or (이웃 반사) the neighbour its reflection meets. */
export const MIRROR = /* glsl */ `
// What it mirrors along its reflection, at a blur (0 sharp … 1 blurred away).
// 이웃 반사: where its reflection meets another body of the raft it shows that body as it was last drawn, blurred
// as the room is and never quite sharp (a neighbour's colour and light in it, not its picture: the frame holds it
// as seen from above, not from here); a surface too rough to show one
// (silicone's and leather's dull sheen) is not traced.
vec3 mirrorOf(Surface s, float rough) {
  vec3 d = normalize(2.0 * s.nS.z * s.nS - vec3(0.0, 0.0, 1.0));
  vec3 seen = envAt(s.o, s.turn * toWorld(d), rough);
  if (rough >= 0.4) return seen;
  vec3 hit = neighbourAlong(s);
  if (hit.z <= 0.0) return seen;
  return mix(seen, radianceOf(textureLod(lastScene, hit.xy, 3.5 + rough * 3.5).rgb), hit.z * (1.0 - smoothstep(0.25, 0.4, rough)));
}
`;
