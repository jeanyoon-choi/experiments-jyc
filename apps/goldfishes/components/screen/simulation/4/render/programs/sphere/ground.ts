// main(), second part: the ground round the sphere, shaded and tinted from the ground-halo pass's two textures.
// Defines cover (how much of the pixel is sphere) and ground. Returns early where the pixel is all ground.

export const GROUND = /* glsl */ `
  // The ground round the sphere (only where some of this pixel is ground).
  float cover = clamp(toFace / cssPerPixel + 0.5, 0.0, 1.0);
  vec3 ground = background;
  if (cover < 1.0 && groundHalo > 0.5) {
    vec4 field = texture(liquidField, uv);
    vec4 near = texture(liquidTint, uv);
    ground *= 1.0 - edgeShadow * field.w;
    // The spheres' colour, bounced onto the ground next to them.
    vec3 nearCoat = near.rgb / max(field.z, 1e-3);
    ground = mix(ground, ground * mix(vec3(1.0), nearCoat * 1.6 + 0.08, 0.6), colourBleed * near.a);
  }
  if (cover <= 0.0) {
    pixel = vec4(ground, 0.0);
    gl_FragDepth = 1.0;
    return;
  }
`;
