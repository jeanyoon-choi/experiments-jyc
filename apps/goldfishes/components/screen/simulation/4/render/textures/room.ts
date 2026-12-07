// The photographed room a look reflects (환경): one light map, fetched when first wanted, grey until it is in.

import { sampling } from "../gl";
import { FACE_ENVIRONMENT } from "../look";
import type { Loading } from "./loading";

/** The photographed rooms (환경), CC0 HDRIs from Poly Haven, shared with bubble/2. */
const LIGHT_FILES = ["photo_studio_loft_hall", "kloofendal_overcast", "studio_small_09", "shanghai_bund", "forest_slope", "lakeside"] as const;

export function createRoom(gl: WebGL2RenderingContext, loading: Loading) {
  // 256 × 128 RGBA half floats (see components/screen/bubble/docs/2.md).
  const lightMap = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, lightMap);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array([0.7, 0.7, 0.7, 1]));
  sampling(gl, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.REPEAT, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  let lightWanted = -1;
  const want = (wanted: number) => {
    // The portrait (FACE_ENVIRONMENT) hangs in the studio.
    const mode = wanted === FACE_ENVIRONMENT ? 2 : wanted;
    const file = LIGHT_FILES[Math.min(Math.max(Math.round(mode), 0), LIGHT_FILES.length - 1)]!;
    if (mode === lightWanted) return;
    lightWanted = mode;
    loading.pending += 1;
    void fetch(`/assets/goldfishes/koons-light/${file}.bin`)
      .then((response) => response.arrayBuffer())
      .then((data) => {
        if (loading.disposed || lightWanted !== mode) return;
        gl.bindTexture(gl.TEXTURE_2D, lightMap);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 256, 128, 0, gl.RGBA, gl.HALF_FLOAT, new Uint16Array(data));
        gl.generateMipmap(gl.TEXTURE_2D);
      })
      .catch(() => {})
      .finally(() => {
        loading.pending -= 1;
      });
  };
  return { texture: lightMap, want, dispose: () => gl.deleteTexture(lightMap) };
}
