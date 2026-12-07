// The coat branch: the spheres' coat on the object, bared to mercury while melted, mirroring its neighbours.

/** Before main(): the light leaving the coat, with its own metalness. */
export const COAT_SURFACE = /* glsl */ `// The light leaving the surface, as SHADING's surfaceOf, with its own metalness (수은화 raises it while melted).
vec3 liquidSurfaceOf(vec3 o, vec3 n, float facing, vec3 coat, vec3 reflected, vec3 reflectedClear, float metal) {
  float fresnel = pow(1.0 - facing, 5.0);
  vec3 bare = reflected * coat;
  vec3 lacquer = coat * irradiance(o, n) + reflected * (0.04 + 0.96 * fresnel);
  vec3 body = mix(lacquer, bare, metal);
  float clear = 0.04 * min(clearcoat * 4.0, 1.0) + 0.96 * clearcoat * fresnel;
  return body * (1.0 - clear) + reflectedClear * clear;
}

`;

/** The rest of main(), to its closing brace. */
export const COAT_BRANCH = /* glsl */ `  // The coat alone has a roughness of its own, and bares to mercury (a material returned above).
  float bare = mercury * (motion.y <= 0.0 ? 0.0 : clamp(motion.y * 1.5 - front * 0.5, 0.0, 1.0));
  float rough = clamp(roughness * (1.0 + 0.6 * variety * (hash(vec3(seed * 61.3, 5.5, 8.8)) - 0.5)), 0.0, 1.0);
  rough = mix(rough, 0.03, bare);
  // 전파's strain over the page's own coat.
  vec3 coat = mix(coatOf(seed), colouring.rgb, colouring.a);
  vec3 reflected = envAt(o, turnLight * toWorld(dir), rough);
  vec3 reflectedClear = clearcoat > 0.0 ? envAt(o, turnLight * toWorld(dir), rough * 0.3) : reflected;
  float nearest = 1e9;
  vec4 hit = vec4(0.0);
  float square = 0.0;
  for (int k = 0; k < 4; k += 1) {
    vec4 c = neighbours[k];
    if (c.z <= 0.0) continue;
    vec3 oc = surface - vec3(c.xy, 0.0);
    float bb = dot(oc, dir);
    float cc = dot(oc, oc) - c.z * c.z;
    float disc = bb * bb - cc;
    if (cc <= 0.0 || disc <= 0.0) continue;
    float along = -bb - sqrt(disc);
    if (along > 0.5 && along < nearest) {
      nearest = along;
      hit = c;
      square = smoothstep(0.0, 0.6, sqrt(disc) / c.z);
    }
  }
  if (nearest < 1e8) {
    vec3 at = surface + dir * nearest;
    vec3 n2 = normalize(at - vec3(hit.xy, 0.0));
    vec3 o2 = toWorld(vec3(at.xy - frame * 0.5, at.z));
    vec3 seen = envAt(o2, turnLight * toWorld(reflect(dir, n2)), rough);
    vec3 other = surfaceOf(o2, turnLight * toWorld(n2), abs(dot(dir, n2)), sqrt(coatOf(hit.w)), seen, seen) * mix(0.55, 1.0, smoothstep(0.0, 0.35 * hit.z, nearest));
    float mirrored = neighbourReflection * (1.0 - smoothstep(0.3, 1.0, rough)) * square;
    reflected = mix(reflected, other, mirrored);
    reflectedClear = mix(reflectedClear, other, neighbourReflection * (1.0 - smoothstep(0.3, 1.0, rough * 0.3)) * square);
  }
  coat = mix(coat, vec3(0.86, 0.87, 0.88), bare);
  vec3 colour = liquidSurfaceOf(o, wn, facing, coat, reflected, reflectedClear, mix(metalness, 1.0, bare));
  pixel = vec4(filmic(colour * 1.25 * exposure), bodyId(seed, 1.0));
}
`;
