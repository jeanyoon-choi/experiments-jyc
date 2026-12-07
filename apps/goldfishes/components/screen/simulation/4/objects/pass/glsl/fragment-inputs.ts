// The fragment shader's head: what it takes from the vertex shader, its samplers and uniforms, its output.

/** Up to SHADING (render/shading.ts), which follows it. */
export const FRAGMENT_INPUTS = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 local;
in vec2 screen;
flat in float seed;
flat in vec4 neighbours[4];
flat in vec4 flow;
flat in vec4 colouring;
flat in float detail;
flat in mat2 turn;
flat in float radius;
flat in vec4 motion;
flat in vec3 winner;
// The fields' tiers (tiers.ts): 64² (every kind), 128², 256², 512² (pools); the membranes' 32², 64², and 128² for
// the 256² pool's slots then the 512² pool's.
uniform sampler2DArray fields0;
uniform sampler2DArray fields1;
uniform sampler2DArray fields2;
uniform sampler2DArray fields3;
uniform sampler2DArray membranes0;
uniform sampler2DArray membranes1;
uniform sampler2DArray membranes2;
uniform float midSlots;
uniform float size;
uniform float puff;
uniform float soften;
uniform float wobble;
uniform float ripple;
uniform float swell;
uniform float mercury;
// 시계 (MORPH_STYLES): the melt floor the outline keeps swaying on; 0 under 금붕어.
uniform float residue;
// 0: its heights alone, and which object it is (the first pass); 1: its material, where the first pass left it the winner.
uniform float shading;
uniform sampler2D sceneWinner;
out vec4 pixel;
`;
