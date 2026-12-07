// What a surface sees round it: the key's softbox, the photographed room, the portrait, 라이브 화면, all of them
// along a reflected ray (envAt), and the light falling on it (irradiance).

export const ENVIRONMENT = /* glsl */ `
// A softbox: a rounded box across the direction c, hotter in its middle;
// larger is softer.
float softbox(vec3 d, vec3 c, float size, float soft) {
  float facing = dot(d, c);
  if (facing <= 0.05) return 0.0;
  vec3 t1 = normalize(cross(c, vec3(0.0, 0.0, 1.0)) + vec3(1e-4, 0.0, 0.0));
  vec3 t2 = cross(c, t1);
  vec2 q = abs(vec2(dot(d, t1), dot(d, t2)) / facing) / size;
  // Rounded well past a square (a hard square reads as a sticker on every sphere).
  float m = pow(pow(q.x, 2.6) + pow(q.y, 2.6), 1.0 / 2.6);
  return (1.0 - smoothstep(1.0 - 0.7 * soft, 1.0 + soft, m)) * (1.0 - 0.55 * min(m * m, 1.0));
}

// The photographed room in world direction w (z up), at a blur.
vec3 photoAt(vec3 w, float blur) {
  vec2 at = vec2(atan(w.x, w.y) / 6.2831853 + 0.5 + lightTurn, acos(clamp(w.z, -1.0, 1.0)) / 3.1415927);
  vec3 seen = textureLod(lightMap, at, blur).rgb;
  // Towards the poles every azimuth meets; a blurred panorama would pinch
  // there into a point, so it eases into the room's average (read once a pixel, in setUpWorld: a material asks for
  // the room several times).
  return mix(roomAverage, seen, smoothstep(0.0, 0.15 + 0.6 * blur / 7.0, sqrt(max(1.0 - w.z * w.z, 0.0))));
}

// Where a ray from world point o along w meets the room's sphere, as a direction from its middle.
vec3 roomHit(vec3 o, vec3 w) {
  float b = dot(o, w);
  float c = dot(o, o) - roomRadius * roomRadius;
  return (o + w * (-b + sqrt(max(b * b - c, 0.0)))) / roomRadius;
}

vec3 screenOf(vec3 w) {
  return w.x * worldRight + w.y * worldNorth + w.z * worldUp;
}

// The portrait as the whole environment: every reflected direction maps
// onto it as a mirror ball's directions map onto its disc (a sphere map, in
// screen space), so each sphere reflects the face across its whole surface.
vec3 faceAt(vec3 w, float blur) {
  vec3 r = screenOf(w);
  float m = 2.0 * sqrt(r.x * r.x + r.y * r.y + (r.z + 1.0) * (r.z + 1.0));
  vec2 disc = r.xy / max(m, 1e-3);
  // The disc covers the image's full width and its face (a portrait is taller than wide).
  vec2 at = vec2(0.5 + disc.x, 0.42 + disc.y * faceAspect);
  // (A level more than its 243 × 320 original took: the layer is about twice its size. Kept off the layer's very
  // edge, which repeats.)
  return textureLod(plates, vec3(clamp(at, vec2(0.004), vec2(0.996)), 0.0), blur + 1.0).rgb;
}

// 라이브 화면: a lit screen showing a live picture, hung on the camera's side of the room (straight towards the
// viewer, whatever the tilt), so a surface facing the viewer mirrors it. The room's light stays as it is; this is
// one more thing in it, as the key's softbox is.
vec3 liveAt(vec3 w, float rough) {
  vec3 r = screenOf(w);
  if (r.z <= 0.02) return vec3(0.0);
  float reach = mix(0.3, 3.0, liveSize);
  vec2 q = r.xy / r.z / (reach * vec2(liveAspect, 1.0));
  float soft = 0.03 + 1.2 * rough;
  float inside = 1.0 - smoothstep(1.0 - soft, 1.0 + soft, max(abs(q.x), abs(q.y)));
  if (inside <= 0.0) return vec3(0.0);
  vec3 seen = textureLod(plates, vec3(clamp(0.5 + 0.5 * q, vec2(0.004), vec2(0.996)), 2.0), rough * 6.0).rgb;
  // A camera's picture is display-encoded; the room's light is linear.
  return seen * seen * inside;
}

// What a sphere's surface at world point o reflects along world direction w
// (z up): the room, the key and, below the horizon, the ground.
vec3 envAt(vec3 o, vec3 w, float rough) {
  vec3 room = vec3(shadowLift * 0.3);
  if (photoStrength > 0.0) {
    room += photoStrength * (photo > 5.5 ? faceAt(w, rough * 6.0) * 1.2 : photoAt(roomHit(o, w), rough * 7.0));
  }
  if (liveScreen > 0.5) room += liveStrength * liveAt(w, rough);
  vec3 key = normalize(keyAt - o);
  float size = mix(0.12, 0.7, keySize);
  float soft = 0.45 + 0.8 * keySize + 1.5 * rough;
  room += keyStrength * 8.0 * softbox(w, key, size * (1.0 + 0.5 * rough), soft);
  room += keyStrength * 0.5 * exp((dot(w, key) - 1.0) / (0.12 + 0.5 * size + 0.3 * rough));
  // The ground: brighter straight down, and darker there in the sphere's own shade.
  float width = 0.08 + 0.6 * rough;
  float below = (1.0 - smoothstep(-width, width, w.z)) * (0.6 + 0.4 * smoothstep(0.0, 1.0, -w.z));
  below *= 1.0 - 0.5 * edgeShadow * smoothstep(0.4, 0.97, -w.z);
  room += groundLight * background * below;
  return lightColour * room;
}

// The light falling on a surface at world point o facing world direction n (for lacquer's body colour).
vec3 irradiance(vec3 o, vec3 n) {
  vec3 light = vec3(shadowLift * 0.3);
  if (photoStrength > 0.0) light += photoStrength * photoAt(n, 7.0);
  light += keyStrength * mix(0.15, 0.6, keySize) * max(dot(n, normalize(keyAt - o)), 0.0);
  light += groundLight * background * 0.5 * max(-n.z, 0.0);
  return lightColour * light;
}
`;
