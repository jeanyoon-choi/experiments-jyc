// What tells one body from another: its id in the frame's alpha (bodyId) and its own turn to the light (turnOf).
// (Uses hash and the uniform variety.)
import { BODY_IDS, BODY_LEVELS, BODY_OBJECT, float } from "../units";

export const BODY = /* glsl */ `
// Which body a pixel of the raft's frame is, kept in the frame's alpha (0: the ground; a sphere below a half, an
// object above), so what is drawn next can tell another body from its own (materials/surface.ts, programs/present.ts).
float bodyId(float seed, float object) {
  return (2.0 + floor(fract(seed * 7.31 + 0.137) * ${float(BODY_IDS)}) + ${float(BODY_OBJECT)} * object) / ${float(BODY_LEVELS)};
}

// A sphere's own turn to the light (구슬마다 차이), as bubble/2's lobes were
// turned: yaw about up, tip and roll.
mat3 turnOf(float seed) {
  float yaw = (hash(vec3(seed * 17.3, 8.1, 5.3)) - 0.5) * 2.4 * variety;
  float tip = (hash(vec3(seed * 87.1, 3.3, 4.4)) - 0.5) * 0.7 * variety;
  float roll = (hash(vec3(seed * 79.3, 4.1, 2.3)) - 0.5) * 1.3 * variety;
  mat3 turnZ = mat3(cos(yaw), sin(yaw), 0.0, -sin(yaw), cos(yaw), 0.0, 0.0, 0.0, 1.0);
  mat3 turnX = mat3(1.0, 0.0, 0.0, 0.0, cos(tip), sin(tip), 0.0, -sin(tip), cos(tip));
  mat3 turnY = mat3(cos(roll), 0.0, -sin(roll), 0.0, 1.0, 0.0, sin(roll), 0.0, cos(roll));
  return turnZ * turnX * turnY;
}
`;
