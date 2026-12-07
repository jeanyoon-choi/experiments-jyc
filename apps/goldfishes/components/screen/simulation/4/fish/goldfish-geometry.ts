// The goldfish's geometry: its parts (body, peduncle, tail, fins, eyes) at two levels of fineness.

import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

/** How finely each part is built: curve segments for the fins, segments for the spheres and the peduncle. */
export type Level = { tail: [number, number]; fin: [number, number]; body: [number, number]; peduncle: number; eye: [number, number] };

/** The full geometry, and a lighter one. */
export const LEVELS: Readonly<Record<"full" | "light", Level>> = {
  full: { tail: [7, 2], fin: [6, 1], body: [22, 15], peduncle: 12, eye: [12, 8] },
  light: { tail: [3, 1], fin: [3, 1], body: [12, 8], peduncle: 8, eye: [6, 4] },
};

/**
 * The light level's outline lies within 0.193 glyph units of the full one's
 * (its body sphere along its length, the largest error; fins, tail, peduncle
 * and eyes within 0.123); drawn at pixel ratio 1, that stays under 0.15 px up
 * to this body scale (0.78; the opening fish are 0.65, 0.13 px at most).
 */
export const LIGHT_SCALE = 0.15 / 0.193;

function tailGeometry(curveSegments: number, bevelSegments: number) {
  const shape = new THREE.Shape();
  shape.moveTo(0.45, 1.12);
  shape.bezierCurveTo(-1.25, 1.82, -3.62, 3.92, -5.8, 4.12);
  shape.bezierCurveTo(-5.28, 2.1, -3.72, 0.64, -2.02, 0);
  shape.bezierCurveTo(-3.72, -0.64, -5.28, -2.1, -5.8, -4.12);
  shape.bezierCurveTo(-3.62, -3.92, -1.25, -1.82, 0.45, -1.12);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { bevelEnabled: true, bevelSegments, bevelSize: 0.16, bevelThickness: 0.16, curveSegments, depth: 0.34, steps: 1 });
  geometry.translate(0, 0, -0.17);
  return geometry;
}

function finGeometry(curveSegments: number, bevelSegments: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-2.1, 0);
  shape.bezierCurveTo(-1.05, 1.4, 0.35, 2.9, 2.35, 2.7);
  shape.bezierCurveTo(1.45, 1.2, 0.45, 0.24, -2.1, 0);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { bevelEnabled: true, bevelSegments, bevelSize: 0.08, bevelThickness: 0.07, curveSegments, depth: 0.15, steps: 1 });
  geometry.translate(0, 0, -0.075);
  return geometry;
}

/** One level's geometry per part (in the scene's part order); extrusions indexed, so shared vertices are shaded once. */
export function partsOf(level: Level): THREE.BufferGeometry[] {
  const body = new THREE.SphereGeometry(1, level.body[0], level.body[1]);
  const peduncle = new THREE.CylinderGeometry(0.68, 1.2, 2.5, level.peduncle, 1);
  peduncle.rotateZ(Math.PI / 2);
  const tail = mergeVertices(tailGeometry(...level.tail));
  const fin = mergeVertices(finGeometry(...level.fin));
  const eye = new THREE.SphereGeometry(0.43, level.eye[0], level.eye[1]);
  return [body, peduncle, tail, fin, fin, fin, eye, eye];
}
