// The tone curve (filmic) and the coat's BRDF (surfaceOf): metal or lacquer under a clear coat.

export const LIGHTING = /* glsl */ `
// A filmic curve (ACES, fitted): bright reflections roll into white, dark ones
// keep the coat dense instead of going grey.
vec3 filmic(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

// The light leaving a surface (world normal n, cosine to the viewer facing)
// towards the viewer, given what it reflects (reflected) and what its clear
// coat reflects (sharper, reflectedClear).
vec3 surfaceOf(vec3 o, vec3 n, float facing, vec3 coat, vec3 reflected, vec3 reflectedClear) {
  float fresnel = pow(1.0 - facing, 5.0);
  vec3 metal = reflected * coat;
  vec3 lacquer = coat * irradiance(o, n) + reflected * (0.04 + 0.96 * fresnel);
  vec3 body = mix(lacquer, metal, metalness);
  float clear = 0.04 * min(clearcoat * 4.0, 1.0) + 0.96 * clearcoat * fresnel;
  return body * (1.0 - clear) + reflectedClear * clear;
}
`;
