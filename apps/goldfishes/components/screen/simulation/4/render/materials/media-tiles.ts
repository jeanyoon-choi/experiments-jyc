// 2D 이미지's pictures as a texture (media.ts samples it on units.ts's printMap unit, which 인쇄물 and it never use
// together): one array of TILE_COUNT square tiles, every set in it (media/pictures.ts), so going between 그림
// is a uniform and not a reload.
//
// The pictures: media/pictures.ts lists them (versions and their sets). After them one more layer, which is not a picture: what each bubble
// shows now, by its seed (media/layout.ts DATA_LAYER), written every frame by loop/media.ts.
//
// Nothing is made or fetched until the material is first chosen: until then the sampler holds one grey texel. Then
// each picture is fetched, cut square to the tile and uploaded on its own, four at a time. The mipmaps are built
// once, when the last has come (rebuilding them as pictures arrive is passes over all the layers during the
// opening, while the objects are being baked: simulation/docs/3.md); until then the
// tiles are read at full size only.

import { sampling } from "../gl";
import { DATA_LAYER, DATA_LAYERS, DATA_SIDE, TILE_COUNT, TILE_SIZE } from "./media/layout";
import { PICTURES } from "./media/pictures";

const AT_ONCE = 4;

export function createMediaTiles(gl: WebGL2RenderingContext) {
  let disposed = false;
  const blank = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, blank);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 40, 40, 255]));
  sampling(gl, gl.TEXTURE_2D_ARRAY, gl.NEAREST, gl.NEAREST);

  let texture: WebGLTexture | null = null;
  let arrived = 0;
  let left = PICTURES.length;

  const mips = () => {
    if (disposed || !texture) return;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  };

  const start = async () => {
    let next = 0;
    const worker = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = TILE_SIZE;
      const context = canvas.getContext("2d", { alpha: false })!;
      while (!disposed && next < Math.min(PICTURES.length, TILE_COUNT)) {
        const layer = next;
        next += 1;
        try {
          const response = await fetch(PICTURES[layer]!);
          if (!response.ok) throw new Error(PICTURES[layer]);
          const bitmap = await createImageBitmap(await response.blob());
          const side = Math.min(bitmap.width, bitmap.height);
          // Cover: the middle square (a tall picture's from a little above the middle, where the face is).
          const top = bitmap.height > bitmap.width ? (bitmap.height - side) * 0.25 : 0;
          context.drawImage(bitmap, (bitmap.width - side) / 2, top, side, side, 0, 0, TILE_SIZE, TILE_SIZE);
          bitmap.close();
          if (disposed || !texture) return;
          gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, TILE_SIZE, TILE_SIZE, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
          arrived += 1;
        } catch {
          // A picture that does not come stays dark.
        }
        left -= 1;
        if (left === 0 && arrived > 0) mips();
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
  };

  return {
    /** Fetches the pictures, the first time it is asked. */
    want() {
      if (disposed || texture) return;
      texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(TILE_SIZE)) + 1, gl.RGBA8, TILE_SIZE, TILE_SIZE, TILE_COUNT + DATA_LAYERS);
      sampling(gl, gl.TEXTURE_2D_ARRAY, gl.LINEAR, gl.LINEAR, gl.MIRRORED_REPEAT, gl.MIRRORED_REPEAT);
      void start();
    },
    texture: () => texture ?? blank,
    /** What each bubble shows now and where its picture lies (DATA_LAYERS layers of DATA_SIDE² texels), after the pictures. */
    /** `layers`: how many of them changed (the first holds the pictures; the rest only where they lie). */
    data(bytes: Uint8Array, layers = DATA_LAYERS) {
      if (disposed || !texture) return;
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, DATA_LAYER, DATA_SIDE, DATA_SIDE, Math.min(layers, DATA_LAYERS), gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    },
    dispose() {
      disposed = true;
      gl.deleteTexture(blank);
      if (texture) gl.deleteTexture(texture);
    },
  };
}
