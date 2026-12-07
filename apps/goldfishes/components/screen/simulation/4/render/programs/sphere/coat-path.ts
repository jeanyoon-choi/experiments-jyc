// main(), last part: the coat (material 0) — the sphere's normal pinched into its seams, its reflection traced
// against the neighbouring spheres, the coat's BRDF, and the pixel and its height written.

import { float, HEIGHT_SPAN, NEIGHBOUR_TEXELS, ROW } from "../../units";

export const COAT_PATH = /* glsl */ `
  // The sphere: round to its edge; where it presses against a neighbour the
  // two meet in one narrow dark seam, turned down only over the last few
  // pixels so the seam is smooth at any size.
  vec2 out2 = da / rr;
  vec3 round3 = vec3(out2, sqrt(max(1.0 - dot(out2, out2), 0.0)));
  float seamWidth = (min(0.05 * rr, 4.0) + 1.0) * mix(0.5, 1.6, crease);
  float riseM = clamp(toEdge / seamWidth, 0.0, 1.0);
  float hM = sqrt(max(1.0 - (1.0 - riseM) * (1.0 - riseM), 0.0));
  vec3 pinched = normalize(vec3(-min((1.0 - riseM) / max(hM, 0.05), 20.0) * edgeGradient, 1.0));
  float atWall = toWall < toFace ? 1.0 - riseM : 0.0;
  vec3 n = normalize(mix(round3, pinched, atWall * atWall * (3.0 - 2.0 * atWall)));
  float facing = clamp(n.z, 0.0, 1.0);
  vec3 dir = normalize(2.0 * n.z * n - vec3(0.0, 0.0, 1.0));
  mat3 turn = turnOf(seedRaw);
  float rough = clamp(roughness * (1.0 + 0.6 * variety * (hash(vec3(seedRaw * 61.3, 5.5, 8.8)) - 0.5)), 0.0, 1.0);
  // The reflected ray, traced against the neighbouring spheres (centres on
  // one plane, the surface point raised by the sphere's own curvature). A
  // hit shows that sphere — its coat, its own reflection — darkened deep in
  // the seam, where light barely reaches.
  vec3 from = vec3(p, n.z * rr);
  float nearest = 1e9;
  vec4 hit = vec4(0.0);
  for (int t = 0; t < ${NEIGHBOUR_TEXELS}; t += 1) {
    vec4 ids = texelFetch(neighbours, ivec2((self % ${ROW}) * ${NEIGHBOUR_TEXELS} + t, self / ${ROW}), 0);
    for (int k = 0; k < 4; k += 1) {
      float id = ids[k];
      if (id <= 0.0) continue;
      vec4 c = bubbleAt(id);
      vec3 oc = from - vec3(c.xy, 0.0);
      float b = dot(oc, dir);
      float cc = dot(oc, oc) - c.z * c.z;
      float disc = b * b - cc;
      if (cc <= 0.0 || disc <= 0.0) continue;
      float along = -b - sqrt(disc);
      if (along > 0.5 && along < nearest) {
        nearest = along;
        hit = c;
      }
    }
  }
  vec2 half2 = frame * 0.5;
  vec3 o = toWorld(vec3(from.xy - half2, from.z));
  vec3 wn = turn * toWorld(n);
  vec3 reflected = envAt(o, turn * toWorld(dir), rough);
  vec3 reflectedClear = clearcoat > 0.0 ? envAt(o, turn * toWorld(dir), rough * 0.3) : reflected;
  if (nearest < 1e8) {
    vec3 at = from + dir * nearest;
    vec3 n2 = normalize(at - vec3(hit.xy, 0.0));
    vec3 o2 = toWorld(vec3(at.xy - half2, at.z));
    vec3 seen = envAt(o2, turn * toWorld(reflect(dir, n2)), rough);
    // Seen through its own coat as well; the second tint is softened (a hue
    // that drifts red reads as a different colour, not as depth).
    vec3 other = surfaceOf(o2, turn * toWorld(n2), abs(dot(dir, n2)), sqrt(coatOf(hit.w)), seen, seen) * mix(0.55, 1.0, smoothstep(0.0, 0.35 * rr, nearest));
    // A rough surface blurs its neighbours away with the rest of what it reflects.
    float mirrored = neighbourReflection * (1.0 - smoothstep(0.3, 1.0, rough));
    reflected = mix(reflected, other, mirrored);
    reflectedClear = mix(reflectedClear, other, neighbourReflection * (1.0 - smoothstep(0.3, 1.0, rough * 0.3)));
  }
  vec3 colour = surfaceOf(o, wn, facing, coat, reflected, reflectedClear);
  // Deep in a seam little light arrives at all.
  colour *= mix(mix(0.5, 0.05, crease), 1.0, smoothstep(0.0, 2.5 * seamWidth, toWall));
  vec3 shown = filmic(colour * 1.25 * exposure);
  // A crisp silhouette: anti-aliased over one device pixel.
  pixel = vec4(mix(ground, shown, cover), cover >= 0.5 ? bodyId(seedRaw, 0.0) : 0.0);
  // Its height as depth, so what is drawn after in the raft's frame (objects/) passes behind it where it is lower.
  gl_FragDepth = cover >= 0.5 ? 0.5 - from.z / ${float(HEIGHT_SPAN)} : 1.0;
`;
