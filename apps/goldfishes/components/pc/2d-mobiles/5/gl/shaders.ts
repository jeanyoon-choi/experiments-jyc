// The compositor's one program. Every quad on every phone is an instance:
// a rect in its group's space, textured from the atlas or a solid colour,
// rounded, clipped to a rect (a feed's viewport) and to its phone's glass.
// Groups carry the motion: a pose eased into another between two moments,
// evaluated here from the time uniform, so the CPU writes a group only when
// a motion begins. Easing formulas mirror model/motion.ts.
// 치환 (pc/2d-mobiles/5): a quad whose tile is a part of the interface also
// carries that tile's cells — a second bitmap of the same size in the atlas
// (filters/cell-map.ts), one cell for each part the painter drew — and each
// mobile how far each kind of cell is substituted; the fragment shader draws
// the cells in the quad's own place, so they scroll, are clipped, thrown and
// faded as the tile is.

export const FLOATS_PER_INSTANCE = 32;
export const GROUP_TEXELS = 5;
/** Groups chain up to this many parents (item → scroll → app → phone). */
export const GROUP_DEPTH = 5;
/** Each phone owns this many consecutive groups; the first is its root (the whole device). */
export const GROUPS_PER_PHONE = 64;
// 200 glasses, and one more: the mobile every glass shows when the field is in step (phone/mirror.ts).
export const MAX_PHONES = 201;
/** A strip tile (the goldfish's tail beat) plays its frames at this many a second. */
export const STRIP_FPS = 11;

export const VERTEX = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

layout(location = 0) in vec2 a_corner;
layout(location = 1) in vec4 i_rect;
layout(location = 2) in vec4 i_uv;
layout(location = 3) in vec4 i_misc;   // layer, radius, group, opacity
layout(location = 4) in vec4 i_color;
layout(location = 5) in vec4 i_clip;
layout(location = 6) in vec4 i_misc2;  // clip group, phone, flags, strip frames
layout(location = 7) in vec4 i_sub;    // the tile's cells: their uv in the atlas
layout(location = 8) in vec4 i_sub2;   // cells' atlas layer, 1 if it has cells, 2 a plain fill on the glass (0: neither), keyword hue (-1: none)

uniform highp sampler2D u_groups;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec4 u_crop;                              // pt cut off each glass: x top, y bottom
uniform vec4 u_phones[${MAX_PHONES}];             // glass top-left (device px), px per pt, glass radius (pt)
uniform vec4 u_filter[${MAX_PHONES}];             // 치환 per mobile: how far substituted 0–1, x the interface, z pictures, w copy; y dark ground 0/1 × 4 + how bare 0–1 (이미지만: cells with no word)

out vec2 v_uv;
out vec2 v_local;
flat out vec2 v_size;
flat out float v_layer;
flat out float v_radius;
flat out vec4 v_color;
flat out vec4 v_clip;
flat out vec4 v_glass;
flat out float v_glassRadius;
flat out float v_flags;
out float v_alpha;
flat out float v_scale;
out vec2 v_cells;
flat out vec4 v_sub2;
flat out vec4 v_filter;

float ease(float kind, float u) {
  float t = clamp(u, 0.0, 1.0);
  if (kind < 0.5) return t;
  if (kind < 1.5) return 1.0 - pow(1.0 - t, 3.0);
  if (kind < 2.5) return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  if (kind < 3.5) return t >= 1.0 ? 1.0 : 1.0 - exp(-6.0 * t) * cos(7.5 * t);
  if (kind < 4.5) return (1.0 - exp(-5.5 * t)) / (1.0 - exp(-5.5));
  if (kind < 5.5) return t * t * t;
  return t >= 1.0 ? 1.0 : 1.0 - exp(-8.0 * t) * cos(5.0 * t);
}

// One group's pose applied to a point; returns its parent (-1: none).
float applyGroup(int g, inout vec2 p, inout float alpha, inout float scale) {
  vec4 timing = texelFetch(u_groups, ivec2(0, g), 0);
  vec4 from = texelFetch(u_groups, ivec2(1, g), 0);
  vec4 to = texelFetch(u_groups, ivec2(2, g), 0);
  vec4 origin = texelFetch(u_groups, ivec2(3, g), 0);
  vec4 fade = texelFetch(u_groups, ivec2(4, g), 0);
  float span = timing.y - timing.x;
  float k = ease(timing.z, span <= 0.0 ? 1.0 : (u_time - timing.x) / span);
  vec4 pose = mix(from, to, k);
  float rot = mix(origin.z, origin.w, k);
  vec2 d = (p - origin.xy) * pose.zw;
  float c = cos(rot);
  float s = sin(rot);
  p = origin.xy + vec2(c * d.x - s * d.y, s * d.x + c * d.y) + pose.xy;
  alpha *= clamp(mix(fade.x, fade.y, k), 0.0, 1.0);
  scale *= sqrt(abs(pose.z * pose.w));
  return timing.w;
}

vec2 chain(int g, vec2 p, inout float alpha, inout float scale) {
  for (int depth = 0; depth < ${GROUP_DEPTH}; depth++) {
    if (g < 0) break;
    g = int(applyGroup(g, p, alpha, scale));
  }
  return p;
}

void main() {
  int phone = int(i_misc2.y);
  vec4 ph = u_phones[phone];
  float alpha = i_misc.w;
  float scale = 1.0;
  vec2 local = a_corner * i_rect.zw;
  vec2 p = chain(int(i_misc.z), i_rect.xy + local, alpha, scale);
  vec2 device = ph.xy + p * ph.z;

  // The feed's viewport: its corners carried by their own group.
  if (i_clip.z > i_clip.x) {
    float a = 1.0;
    float s = 1.0;
    int cg = int(i_misc2.x);
    vec2 c0 = chain(cg, i_clip.xy, a, s);
    vec2 c1 = chain(cg, i_clip.zw, a, s);
    v_clip = vec4(ph.xy + min(c0, c1) * ph.z, ph.xy + max(c0, c1) * ph.z);
  } else {
    v_clip = vec4(-1e6, -1e6, 1e6, 1e6);
  }
  // The glass moves with the phone's root group (group 0 of the phone).
  float ga = 1.0;
  float gs = 1.0;
  int root = phone * ${GROUPS_PER_PHONE};
  vec2 g0 = chain(root, vec2(0.0, u_crop.x), ga, gs);
  vec2 g1 = chain(root, vec2(390.0, 844.0 - u_crop.y), ga, gs);
  v_glass = vec4(ph.xy + g0 * ph.z, ph.xy + g1 * ph.z);
  v_glassRadius = ph.w * ph.z * gs;

  v_uv = mix(i_uv.xy, i_uv.zw, a_corner);
  if (i_misc2.w > 0.5) {
    // A strip of frames, top to bottom: play them from the clock, each phone at its own phase.
    float frames = i_misc2.w;
    float frame = mod(floor(u_time * ${STRIP_FPS}.0 + float(phone) * 5.0), frames);
    v_uv.y = mix(i_uv.y, i_uv.w, (frame + a_corner.y) / frames);
  }
  v_local = local;
  v_size = i_rect.zw;
  v_layer = i_misc.x;
  v_radius = i_misc.y;
  v_color = i_color;
  v_flags = i_misc2.z;
  v_alpha = alpha;
  v_scale = ph.z * scale;
  v_cells = mix(i_sub.xy, i_sub.zw, a_corner);
  v_sub2 = i_sub2;
  v_filter = u_filter[phone];
  vec2 ndc = device / u_resolution * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
}
`;

export const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DArray;

uniform sampler2DArray u_atlas;
uniform vec2 u_resolution;
uniform vec4 u_sub;   // 치환: x unused, y frame (pt), z cell opacity, w colour (0 the ground, 1 the keyword's)

in vec2 v_uv;
in vec2 v_local;
flat in vec2 v_size;
flat in float v_layer;
flat in float v_radius;
flat in vec4 v_color;
flat in vec4 v_clip;
flat in vec4 v_glass;
flat in float v_glassRadius;
flat in float v_flags;
in float v_alpha;
flat in float v_scale;
in vec2 v_cells;
flat in vec4 v_sub2;
flat in vec4 v_filter;

out vec4 outColor;

float roundedBox(vec2 p, vec2 half_, float r) {
  vec2 q = abs(p) - half_ + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 hueColor(float h) {
  vec3 c = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return mix(vec3(1.0), c, 0.88);
}

void main() {
  vec4 color = v_layer >= 0.0 ? texture(u_atlas, vec3(v_uv, v_layer)) * v_color : v_color;
  vec4 tile = color;
  // 치환: each part of the tile becomes a cell — a ground, a frame, one word stretched to fill it — read from the
  // tile's cells (filters/cell-map.ts: r ink, g pt inside the cell / 12, b its kind × 50, a the ink of the picture under it).
  // The interface, pictures and copy fade apart, and each mobile in its own time (phone/engine.ts, filters/rumour.ts).
  // A plain fill on the glass (an app's own ground between its tiles) goes to the cells' ground with the interface,
  // so no glass is left dark where no tile lies.
  float dark = step(2.0, v_filter.y);
  // 이미지만: the cells are bare, the ground alone, no word and no frame.
  float bare = v_filter.y - 4.0 * dark;
  if (v_sub2.y > 1.5) color = mix(color, vec4(vec3(1.0 - dark), 1.0) * color.a, v_filter.x * u_sub.z);
  else if (v_sub2.y > 0.5 && u_sub.z > 0.0 && (v_filter.x > 0.0 || v_filter.z > 0.0 || v_filter.w > 0.0)) {
    vec4 m = textureLod(u_atlas, vec3(v_cells, v_sub2.x), 0.0);
    // The kind is not a quantity: read from the one texel under the pixel, never blended with its neighbour's.
    ivec2 texel = ivec2(v_cells * vec2(textureSize(u_atlas, 0).xy));
    float kind = floor(texelFetch(u_atlas, ivec3(texel, int(v_sub2.x)), 0).b * 5.1 + 0.5);
    float ui = v_filter.x;
    bool picture = kind > 0.5 && kind < 2.5;
    // 0 none, 1 a picture, 2 a face, 3 copy, 4 the interface, 5 the interface on a picture.
    float into = kind < 0.5 ? 0.0 : kind < 1.5 ? v_filter.z : kind < 2.5 ? min(ui, v_filter.z) : kind < 3.5 ? v_filter.w : ui;
    vec3 ground = vec3(1.0 - dark);
    vec3 ink = vec3(dark);
    vec3 cellGround = ground;
    vec3 cellInk = ink;
    bool hued = u_sub.w > 0.5 && v_sub2.z >= 0.0;
    if (hued && (kind < 1.5 || (kind > 2.5 && kind < 3.5))) {
      cellGround = hueColor(v_sub2.z);
      cellInk = vec3(0.0);
    }
    cellGround = mix(cellGround, ground, bare);
    float inside = m.g * 12.0;
    float shape = clamp(inside * v_scale, 0.0, 1.0);
    float frameWidth = u_sub.y > 0.0 ? max(u_sub.y, 1.0 / v_scale) : 0.0;
    float mark = frameWidth > 0.0 ? clamp((frameWidth - inside) * v_scale + 0.5, 0.0, 1.0) : 0.0;
    // The word's edge stays sharp however far the cells are enlarged.
    float letters = clamp((m.r - 0.5) / max(fwidth(m.r), 0.004) + 0.5, 0.0, 1.0);
    // Under the cells the tile's own ground goes to the cells' ground with the interface, in the tile's own shape;
    // a picture keeps its place there until pictures themselves are substituted.
    vec4 under = mix(color, vec4(ground, 1.0) * color.a, ui * u_sub.z);
    if (picture || kind > 4.5) under = mix(under, color, shape);
    vec4 cell = vec4(mix(cellGround, cellInk, max(mark, letters) * (1.0 - bare)), 1.0);
    color = mix(under, cell, kind < 0.5 ? 0.0 : into * shape * u_sub.z);
    if (kind > 4.5) {
      // What lies on a picture gives way to the picture's own cell, whose word runs under it (a).
      float below = clamp((m.a - 0.5) / max(fwidth(m.a), 0.004) + 0.5, 0.0, 1.0);
      vec3 pictureGround = hued ? hueColor(v_sub2.z) : ground;
      vec3 pictureInk = hued ? vec3(0.0) : ink;
      color = mix(color, vec4(mix(pictureGround, pictureInk, below), 1.0), v_filter.z * u_sub.z);
    }
    // 이미지만: the tile is painted with its photographs alone (paint/worker.ts), and shows as it is.
    color = mix(color, tile, bare * u_sub.z);
  }
  float alpha = v_alpha;
  if (v_radius > 0.0) {
    float d = roundedBox(v_local - v_size * 0.5, v_size * 0.5, min(v_radius, min(v_size.x, v_size.y) * 0.5));
    alpha *= clamp(0.5 - d * v_scale, 0.0, 1.0);
  }
  vec2 fp = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y);
  vec2 inside = min(fp - v_clip.xy, v_clip.zw - fp);
  alpha *= clamp(min(inside.x, inside.y) + 0.5, 0.0, 1.0);
  if (v_flags > 0.5) {
    vec2 center = (v_glass.xy + v_glass.zw) * 0.5;
    float d = roundedBox(fp - center, (v_glass.zw - v_glass.xy) * 0.5, v_glassRadius);
    alpha *= clamp(0.5 - d, 0.0, 1.0);
  }
  if (alpha <= 0.0) discard;
  outColor = color * alpha;
}
`;
