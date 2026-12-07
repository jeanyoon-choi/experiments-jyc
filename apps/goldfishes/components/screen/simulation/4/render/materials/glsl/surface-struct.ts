// The `material` and `time` uniforms and the Surface struct: the point being shaded, as every material receives it.

export const SURFACE_STRUCT = /* glsl */ `
uniform float material;               // 0 the coat (bubble/7); otherwise a material's id (render/materials)
uniform float time;                   // seconds, for anything that moves on its own

// The point being shaded, in the frames a material needs.
struct Surface {
  vec3 o;          // world point (z up)
  vec3 n;          // world normal, turned with the object's own turn to the room
  vec3 nS;         // the normal on screen (x right, y down, z towards the camera)
  mat3 turn;       // its own turn to the room (구슬마다 차이): world directions it looks along go through it
  float facing;    // cosine to the camera
  vec3 albedo;     // its colour: the coat, or 전파's strain or a logo's brand over it
  float dyed;      // how much of albedo is a strain's or brand's (0: its own coat)
  float occlusion; // 1 open … 0 deep in a hollow or a seam
  vec3 grainAt;    // a point fixed on it, for texture (moves with it)
  vec2 q;          // where on it, in its own unit disc (an object's field frame; y down)
  mat2 qTurn;      // turns a direction in q's frame onto the screen (objects are turned): add detail slopes to nS through it
  float seed;      // its own number, 0–1
  float radius;    // its size, CSS px
  float edge;      // CSS px to its outline or the nearest wall
  float relief;    // its height over the ground, 0 at the outline … about 1 at its highest
  vec3 behind;     // the ground as shown behind it
  float melt;      // a morph's melt, 0–1
  float body;      // which body it is in the raft's frame (SHADING bodyId)
  vec3 disc;       // its bubble: centre (screen, CSS px) and radius
  vec4 beside;     // the neighbouring bubble that reaches furthest in here: centre, radius, seed (radius 0: none)
  vec4 beside2;    // and the next
};
`;
