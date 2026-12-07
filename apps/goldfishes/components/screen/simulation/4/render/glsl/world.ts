// The world's frame on screen, tilted by viewTilt: its globals, screen → world (toWorld), and setUpWorld, which a
// program's main() calls first.

export const WORLD_FRAME = /* glsl */ `
// The world's frame on screen (y down, z towards the camera): right, north
// and up, tilted from straight above (up towards the camera) to the side
// (up towards the top of the screen).
vec3 worldRight;
vec3 worldNorth;
vec3 worldUp;
vec3 keyWorld;
// The room is finite: the key hangs at a distance and the photographed room
// is a sphere round the raft, so each sphere sees them from where it is, its
// highlight and reflection a little different from its neighbours'.
float roomRadius;
vec3 keyAt;
vec3 roomAverage;
`;

export const TO_WORLD = /* glsl */ `
vec3 toWorld(vec3 d) {
  return vec3(dot(d, worldRight), dot(d, worldNorth), dot(d, worldUp));
}
`;

export const SET_UP_WORLD = /* glsl */ `
void setUpWorld() {
  float tilt = viewTilt * 1.5707963;
  worldRight = vec3(1.0, 0.0, 0.0);
  worldNorth = vec3(0.0, -cos(tilt), -sin(tilt));
  worldUp = vec3(0.0, -sin(tilt), cos(tilt));
  keyWorld = toWorld(keyScreen);
  roomRadius = 1.5 * length(frame);
  keyAt = keyWorld * 0.9 * length(frame);
  roomAverage = textureLod(lightMap, vec2(0.5), 8.0).rgb;
}
`;
