// main(), third part: under any material but the coat, the sphere as one Surface handed to shadeMaterial
// (materials/). Returns when it has drawn.

import { float, HEIGHT_SPAN } from "../../units";

export const MATERIAL_SURFACE = /* glsl */ `
  // 재질 (bubble/8, render/materials): every material but the coat shades the sphere from one Surface — a ball,
  // darkened into the seams where it presses its neighbours. (액체 막's flat cap went with 액체: user, 2026-11-11.)
  if (material > 0.5) {
    vec2 ballAt = da / rr;
    vec3 ball = vec3(ballAt, sqrt(max(1.0 - dot(ballAt, ballAt), 0.0)));
    vec3 nS = ball;
    float lift = ball.z * rr;
    float seam = toWall < toFace ? smoothstep(0.0, 0.35 * rr, toWall) : 1.0;
    Surface sf;
    sf.o = toWorld(vec3(p - frame * 0.5, lift));
    sf.nS = nS;
    sf.turn = turnOf(seedRaw);
    sf.n = sf.turn * toWorld(nS);
    sf.facing = clamp(nS.z, 0.0, 1.0);
    sf.albedo = coat;
    sf.dyed = 0.0;
    sf.occlusion = mix(0.3, 1.0, seam);
    sf.grainAt = vec3(da * 1.6, seedRaw * 13.0);
    sf.q = da / rr;
    sf.qTurn = mat2(1.0);
    sf.seed = seedRaw;
    sf.radius = rr;
    sf.edge = toEdge;
    sf.relief = ball.z;
    sf.behind = ground;
    sf.melt = 0.0;
    sf.body = bodyId(seedRaw, 0.0);
    sf.disc = vec3(a.xy, rr);
    sf.beside = beside;
    sf.beside2 = beside2;
    pixel = vec4(mix(ground, shadeMaterial(sf), cover), cover >= 0.5 ? sf.body : 0.0);
    gl_FragDepth = cover >= 0.5 ? 0.5 - lift / ${float(HEIGHT_SPAN)} : 1.0;
    return;
  }
`;
