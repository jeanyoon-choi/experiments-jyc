// The stills (SHADING plates): one array texture whose layers are the portrait, the hide and 라이브 화면's picture
// (live/screen.ts writes that one). The portrait and the hide are each loaded when first wanted (grey, and flat,
// until then).

import { sampling } from "../gl";
import type { Loading } from "./loading";

const FACE_IMAGE = "/images/0908/tech-power-faces/008.jpg";
/** 맥시멀 믹스's leather: a scanned hide's normal and grain (public/assets/goldfishes/materials/sources.txt). */
const HIDE_IMAGE = "/assets/goldfishes/materials/leather-red-02.png";
/** The stills' layers (SHADING plates) are this size. */
export const PLATE_SIZE = 512;
/** 라이브 화면's layer: dark until a frame arrives. */
export const LIVE_LAYER = 2;

export function createPlates(gl: WebGL2RenderingContext, loading: Loading) {
  const plates = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, plates);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(PLATE_SIZE) + 1, gl.RGBA8, PLATE_SIZE, PLATE_SIZE, 3);
  sampling(gl, gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.REPEAT, gl.REPEAT);
  for (const [layer, value] of [[0, 90], [1, 128], [LIVE_LAYER, 0]] as const) {
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, PLATE_SIZE, PLATE_SIZE, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(PLATE_SIZE * PLATE_SIZE * 4).fill(value));
  }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  /** Loads an image into a layer, drawn to the layer's size, and calls back with it once it is there. */
  const loadPlate = (layer: number, source: string, loaded?: (image: HTMLImageElement) => void) => {
    const image = new Image();
    loading.pending += 1;
    image.onerror = () => {
      loading.pending -= 1;
    };
    image.onload = () => {
      loading.pending -= 1;
      if (loading.disposed) return;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = PLATE_SIZE;
      canvas.getContext("2d")!.drawImage(image, 0, 0, PLATE_SIZE, PLATE_SIZE);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, plates);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, PLATE_SIZE, PLATE_SIZE, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      loaded?.(image);
    };
    image.src = source;
  };
  let faceAspect = 1;
  let faceWanted = false;
  const wantFace = () => {
    if (faceWanted) return;
    faceWanted = true;
    loadPlate(0, FACE_IMAGE, (image) => (faceAspect = image.naturalWidth / Math.max(1, image.naturalHeight)));
  };
  let hideWanted = false;
  const wantHide = () => {
    if (hideWanted) return;
    hideWanted = true;
    loadPlate(1, HIDE_IMAGE);
  };
  return {
    texture: plates,
    wantFace,
    wantHide,
    /** The portrait's width over its height (1 until it is in). */
    faceAspect: () => faceAspect,
    dispose: () => gl.deleteTexture(plates),
  };
}
