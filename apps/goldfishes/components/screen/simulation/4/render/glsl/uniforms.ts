// SHADING's uniforms: every Look parameter (look.ts) under its own name, the field's size, the room and the stills.

export const SHADING_UNIFORMS = /* glsl */ `
uniform vec2 frame;                   // CSS px
uniform sampler2D lightMap;           // the photographed room (CC0 HDRI), as a panorama
// Stills, 512² layers of one array (a fragment shader has sixteen texture units, and the objects' use them all):
// 0 a portrait (환경 일론 머스크), as the whole environment; 1 a scanned hide (materials/mix.ts leather);
// 2 라이브 화면's picture, replaced as its frames arrive (assets.ts).
uniform mediump sampler2DArray plates;
uniform float faceAspect;             // its width over its height
uniform float liveScreen;             // 라이브 화면: 0 none, otherwise a live picture (plates layer 2) hung in the room
uniform float liveStrength;
uniform float liveSize;               // 0 small … 1 across most of what a sphere mirrors
uniform float liveAspect;             // the picture's width over its height
uniform vec3 lightColour;             // the light's colour
uniform vec3 background;              // the ground's colour (what the spheres rest in)
uniform float exposure;
// Material
uniform float metalness;              // 0 glossy lacquer (the coat lit) … 1 coloured metal (the coat tints reflections)
uniform float roughness;              // how blurred reflections are
uniform float clearcoat;              // a clear layer, reflecting untinted, most towards the rim
// Light
uniform float viewTilt;               // 0 the camera straight above … 1 from the side (bubble/2)
uniform float lightTurn;              // turns the photographed room and the key together, 0–1
uniform float photo;                  // which photographed room
uniform float photoStrength;
uniform float keyStrength;            // the key light: a softbox far brighter than the room
uniform float keySize;                // 0 small and crisp … 1 large and soft
uniform float shadowLift;             // light everywhere, lifting the dark parts
// Ground
uniform float groundLight;            // the ground's brightness, as reflected below the horizon
uniform float edgeShadow;             // the spheres' shade on the ground and in their own rims; 0 none
uniform float colourBleed;            // the spheres' colour on the ground next to them
// Raft
uniform float neighbourReflection;    // how much each sphere mirrors its neighbours
uniform float crease;                 // how deep and dark the seams between spheres are
uniform vec3 keyScreen;               // towards the key, on screen (from viewTilt and lightTurn)
`;
