// The material branch: every material but the coat, shaded from one Surface (render/materials).

/** Inside main(), after DEPTH_AND_WORLD: returns the pixel when a material is chosen. */
export const MATERIAL_BRANCH = /* glsl */ `  // 재질 (bubble/8, render/materials): every material but the coat shades the object from one Surface. Its
  // hollows are where its surface lies below its own blurred height (an unsharp mask of the height field: eye
  // sockets, folds, the gaps between a GPU's fans).
  if (material > 0.5) {
    // One read where both are the same field at the same blur.
    float aroundFrom = fieldAt(p, flow.x, lod + motion.z + 3.5).r;
    float aroundTo = flow.y == flow.x && motion.w == motion.z ? aroundFrom : fieldAt(p, flow.y, lod + motion.w + 3.5).r;
    float around = mix(aroundFrom, aroundTo, settled);
    float hollow = max(around - h, 0.0) / max(0.15, around);
    Surface sf;
    sf.o = o;
    sf.n = wn;
    sf.nS = surfaceNormal;
    sf.turn = turnLight;
    sf.facing = facing;
    sf.albedo = mix(coatOf(seed), colouring.rgb, colouring.a);
    sf.dyed = colouring.a;
    sf.occlusion = clamp(1.0 - 1.8 * hollow, 0.0, 1.0);
    sf.grainAt = vec3(p * 140.0, seed * 13.0);
    sf.q = p;
    sf.qTurn = turn;
    sf.seed = seed;
    sf.radius = radius;
    sf.edge = -s * radius;
    sf.relief = h;
    sf.behind = background;
    sf.melt = melt;
    sf.body = bodyId(seed, 1.0);
    // simulation/3: its bubble, and the neighbouring bubble that reaches furthest in here.
    sf.disc = vec3(screen - turn * local * radius, radius / max(size, 1e-3));
    sf.beside = vec4(0.0);
    sf.beside2 = vec4(0.0);
    float besideDepth = -1e9;
    float beside2Depth = -1e9;
    for (int k = 0; k < 4; k += 1) {
      vec4 c = neighbours[k];
      if (c.z <= 0.0) continue;
      float reach = 1.0 - length(screen - c.xy) / c.z;
      if (reach > besideDepth) {
        beside2Depth = besideDepth;
        sf.beside2 = sf.beside;
        besideDepth = reach;
        sf.beside = c;
      } else if (reach > beside2Depth) {
        beside2Depth = reach;
        sf.beside2 = c;
      }
    }
    joinNeighbours(sf);
    pixel = vec4(shadeMaterial(sf), sf.body);
    return;
  }
`;
