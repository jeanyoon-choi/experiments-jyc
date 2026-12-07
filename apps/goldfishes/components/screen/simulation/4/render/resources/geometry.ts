// What the raft's programs draw: the screen's square, and the same square once per bubble (x y radius seed).

import { BUBBLE_FLOATS, MAX_BUBBLES } from "../units";

export type Geometry = ReturnType<typeof createGeometry>;

export function createGeometry(gl: WebGL2RenderingContext) {
  const square = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, square);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const screen = gl.createVertexArray();
  gl.bindVertexArray(screen);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const all = new Float32Array(MAX_BUBBLES * BUBBLE_FLOATS);
  const bubbleBuffer = gl.createBuffer();
  const bubbleMesh = gl.createVertexArray();
  gl.bindVertexArray(bubbleMesh);
  gl.bindBuffer(gl.ARRAY_BUFFER, square);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, bubbleBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, all.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, BUBBLE_FLOATS * 4, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.bindVertexArray(null);

  return {
    /** Every bubble's floats, written by the caller (FoamRenderer.bubbles). */
    all,
    /** The full-screen square. */
    screen,
    /** The square, instanced once per bubble. */
    bubbleMesh,
    /** Sends the first `count` of `bubbles` to the instances. */
    upload(bubbles: Float32Array, count: number) {
      gl.bindBuffer(gl.ARRAY_BUFFER, bubbleBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, bubbles, 0, count * BUBBLE_FLOATS);
    },
    dispose() {
      for (const buffer of [square, bubbleBuffer]) gl.deleteBuffer(buffer);
      for (const vao of [screen, bubbleMesh]) gl.deleteVertexArray(vao);
    },
  };
}
