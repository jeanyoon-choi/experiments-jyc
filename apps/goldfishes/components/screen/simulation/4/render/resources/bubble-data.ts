// The bubbles as the composite reads them: their floats and each one's neighbour list, in two data textures
// ROW bubbles wide (units.ts).

import { sampling } from "../gl";
import { createNeighbourSweep } from "../neighbours";
import { MAX_BUBBLES, NEIGHBOUR_TEXELS, ROW } from "../units";

export type BubbleData = ReturnType<typeof createBubbleData>;

export function createBubbleData(gl: WebGL2RenderingContext) {
  const dataTexture = (width: number, height: number) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, height, 0, gl.RGBA, gl.FLOAT, null);
    sampling(gl, gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST);
    return texture;
  };
  const bubbles = dataTexture(ROW, MAX_BUBBLES / ROW);
  const neighbours = dataTexture(ROW * NEIGHBOUR_TEXELS, MAX_BUBBLES / ROW);
  const neighboursOf = createNeighbourSweep();

  return {
    bubbles,
    neighbours,
    /** Sends the first `count` bubbles and, per bubble, the bubbles it overlaps, most deeply pressed kept (neighbours.ts). */
    upload(data: Float32Array, count: number) {
      const rows = Math.max(1, Math.ceil(count / ROW));
      const neighbourIds = neighboursOf(data, count);
      gl.bindTexture(gl.TEXTURE_2D, bubbles);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ROW, rows, gl.RGBA, gl.FLOAT, data, 0);
      gl.bindTexture(gl.TEXTURE_2D, neighbours);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ROW * NEIGHBOUR_TEXELS, rows, gl.RGBA, gl.FLOAT, neighbourIds, 0);
    },
    dispose() {
      gl.deleteTexture(bubbles);
      gl.deleteTexture(neighbours);
    },
  };
}
