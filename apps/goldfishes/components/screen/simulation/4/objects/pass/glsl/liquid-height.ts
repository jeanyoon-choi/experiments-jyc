// The surface's height and normal: main()'s first half, from the flowing outline to the depth written.

/** main() opens: covered pixels dropped, the melt's patches, the sway, the outline (discard outside it). */
export const OUTLINE = /* glsl */ `void main() {
  // Under another surface: nothing more is read.
  if (shading > 0.5 && any(greaterThan(abs(texelFetch(sceneWinner, ivec2(gl_FragCoord.xy), 0).rgb - winner), vec3(0.002)))) discard;
  float shape = clamp(flow.z, -0.4, 1.4);
  vec2 p = local;
  // It melts and sets in patches that run over it, not all at once (the T-1000 pulling itself back
  // into shape): the melt here leads or lags the object's by up to a quarter.
  // Worked out only where it is read below: by the melt, by the sway, or (shaded, in the coat) by the mirror.
  float front = 0.0;
  if (!(flow.w <= 0.0) || !(motion.x <= 0.0) || (shading > 0.5 && !(material > 0.5) && !(motion.y <= 0.0))) {
    front = 0.5 + 0.25 * (sin(p.x * 2.3 + p.y * 1.7 + seed * 9.0 + time * 0.9) + sin(p.y * 3.1 - p.x * 1.3 + seed * 5.0 - time * 0.7));
  }
  float melt = flow.w <= 0.0 ? 0.0 : clamp(flow.w * 1.5 - front * 0.5, 0.0, 1.0);
  // The sway: the melt's, or a ring-down's (morph.ts motion), or the style's floor, breathing per object. It only
  // displaces the outline; the drop's surface below is worked out only while it really melts.
  float sway = max(motion.x <= 0.0 ? 0.0 : clamp(motion.x * 1.5 - front * 0.5, 0.0, 1.0), residue * (0.7 + 0.3 * sin(time * 0.5 + seed * 17.0)));
  // Melted, the liquid's outline and everything on it sway: a slow, smooth displacement, its own per object.
  if (sway > 0.0) {
    float phase = seed * 37.0;
    vec2 sway2 = vec2(
      sin(p.y * 3.1 + time * 2.3 + phase) + 0.5 * sin(p.x * 5.3 - time * 3.7 + phase * 1.7),
      cos(p.x * 2.7 - time * 2.9 + phase * 1.3) + 0.5 * sin(p.y * 4.9 + time * 3.3 - phase)
    );
    p += sway2 * wobble * sway * 0.67;
  }
  float lod = max(detail, melt * soften);
  vec4 a = fieldAt(p, flow.x, lod + motion.z);
  vec4 b = flow.y == flow.x ? a : fieldAt(p, flow.y, lod + motion.w);
  float s = mix(a.g, b.g, shape);
  if (s > 0.0) discard;
  float settled = clamp(shape, 0.0, 1.0);

`;

/** The solid's surface, and over it, while melted, the liquid's: a drop over the outline, its ripples, its slopes. */
export const LIQUID_HEIGHT = /* glsl */ `  // The solid: the two objects' own surfaces (seen only where it is not melted).
  vec3 na = vec3(a.ba, sqrt(max(0.0, 1.0 - dot(a.ba, a.ba))));
  vec3 nb = vec3(b.ba, sqrt(max(0.0, 1.0 - dot(b.ba, b.ba))));
  float h = mix(a.r, b.r, settled);
  vec3 n = normalize(mix(na, nb, settled));

  if (melt > 0.0) {
    // The liquid: a drop held by surface tension over the outline as it is now — the two shapes'
    // membranes blended, rounded off at the flowing edge (a sphere's fall over the last stretch in).
    float d = max(-s, 1e-5);
    // The edge: rises as a sphere of radius EDGE does from its rim.
    const float EDGE = 0.45;
    float edge = sqrt(2.0 * EDGE * d);
    float membrane = membraneAt(p, lod);
    // A smooth minimum of the two, so they meet without a crease.
    const float KNEE = 0.12;
    float pick = clamp(0.5 + 0.5 * (edge - membrane) / KNEE, 0.0, 1.0);
    float lh = swell * (mix(edge, membrane, pick) - KNEE * pick * (1.0 - pick));
    // Ripples running in from the edge, a few, dying out inward (at one amplitude over all of it they were
    // rings parallel to its outline, a contour map; user, 2026-11-05).
    float wave = -s * 26.0 - time * 7.0 + seed * 40.0;
    float swing = ripple * 0.025 * sway * smoothstep(0.0, 0.05, d) * exp(-d / 0.12);
    lh += swing * sin(wave);
    h = mix(h, lh, melt);
    // Its slopes (sixteen more reads of the fields) only where it is shaded: the first pass wants its height alone
    // (2026-11-18: a melting object that filled the screen cost 20 ms of a 54 ms frame, most of it here).
    if (shading > 0.5) {
      float e = TEXEL * exp2(lod) * 1.5;
      vec2 slope = vec2(outlineAt(p + vec2(e, 0.0), lod) - outlineAt(p - vec2(e, 0.0), lod), outlineAt(p + vec2(0.0, e), lod) - outlineAt(p - vec2(0.0, e), lod)) / (2.0 * e);
      vec2 inward = -slope / max(length(slope), 1e-4);
      vec2 edgeSlope = inward * sqrt(2.0 * EDGE) / (2.0 * sqrt(d));
      float me = TEXEL * exp2(max(lod, 2.0)) * 2.0;
      vec2 membraneSlope = vec2(membraneAt(p + vec2(me, 0.0), lod) - membraneAt(p - vec2(me, 0.0), lod), membraneAt(p + vec2(0.0, me), lod) - membraneAt(p - vec2(0.0, me), lod)) / (2.0 * me);
      vec2 grad = swell * mix(edgeSlope, membraneSlope, pick);
      grad += inward * swing * 26.0 * cos(wave);
      vec3 nl = normalize(vec3(-grad, 1.0));
      float molten = smoothstep(0.0, 0.55, melt);
      n = normalize(mix(n, nl, molten));
    }
  }

`;

/** Into the raft's frame: depth written (the first pass ends here), then the world the materials shade in. */
export const DEPTH_AND_WORLD = /* glsl */ `  // Into the raft's frame: turned with the object, heights stretched by puff (the normal's height shrinks by as much).
  vec3 surface = vec3(screen, h * radius / size * puff);
  vec3 surfaceNormal = normalize(vec3(turn * n.xy * puff, n.z * size));
  // Depth 0.5 − height / 8192, as the composite writes the spheres'.
  gl_FragDepth = 0.5 - surface.z / 8192.0;
  if (shading < 0.5) {
    pixel = vec4(winner, 1.0);
    return;
  }

  setUpWorld();
  vec3 dir = normalize(2.0 * surfaceNormal.z * surfaceNormal - vec3(0.0, 0.0, 1.0));
  float facing = clamp(surfaceNormal.z, 0.0, 1.0);
  mat3 turnLight = turnOf(seed);
  vec3 o = toWorld(vec3(surface.xy - frame * 0.5, surface.z));
  vec3 wn = turnLight * toWorld(surfaceNormal);
`;
