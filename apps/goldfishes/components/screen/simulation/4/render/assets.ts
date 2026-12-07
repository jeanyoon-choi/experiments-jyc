// What a look shows that is fetched or painted: the photographed rooms, the stills (SHADING plates) and 인쇄물's
// sheets. Nothing is asked for until a look first wants it; each sits as a plain placeholder until it is in.
// Each lives in its own module (textures/room.ts, textures/plates.ts, live/screen.ts, materials/print-sheets.ts,
// materials/media-tiles.ts); this file asks for them and binds them, in `use`.

import { createLiveScreen } from "./live/screen";
import { FACE_ENVIRONMENT, type Look } from "./look";
import { MEDIA_MATERIAL } from "./materials/media";
import { createMediaTiles } from "./materials/media-tiles";
import { MIX_MATERIAL } from "./materials/mix";
import { PRINT_MATERIAL } from "./materials/print";
import { createPrintMap } from "./materials/print-sheets";
import { createLoading } from "./textures/loading";
import { createPlates } from "./textures/plates";
import { createRoom } from "./textures/room";
import { UNIT } from "./units";

export type Assets = {
  /**
   * Asks for what `look` shows (each the first time) and binds the stills, the sheets and the room on their units
   * (units.ts) — every frame: an upload binds on whichever unit is active when it arrives.
   */
  use(look: Look): void;
  /** The portrait's width over its height (1 until it is in). */
  faceAspect(): number;
  /** 라이브 화면's picture's width over its height (1 until its first frame). */
  liveAspect(): number;
  /** 2D 이미지: what each bubble shows now (materials/media-tiles.ts data), for this frame. */
  mediaData(bytes: Uint8Array, layers?: number): void;
  /** Whether every room, still and sheet asked for is in. */
  loaded(): boolean;
  dispose(): void;
};

export function createAssets(gl: WebGL2RenderingContext): Assets {
  /** Rooms and stills asked for and not yet in (loaded(), for `?replay`). */
  const loading = createLoading();
  const room = createRoom(gl, loading);
  const plates = createPlates(gl, loading);
  const live = createLiveScreen(gl, plates.texture);

  // 인쇄물's sheets (materials/print-sheets.ts): painted in a worker the first time that material is chosen.
  const printMap = createPrintMap(gl);
  // 2D 이미지's tiles (materials/media-tiles.ts), on the sheets' unit while that material is in use.
  const mediaTiles = createMediaTiles(gl);

  return {
    use(look) {
      if (look.photoStrength > 0) room.want(look.photo);
      if (look.photo === FACE_ENVIRONMENT) plates.wantFace();
      if (Math.round(look.material) === MIX_MATERIAL.id) plates.wantHide();
      gl.activeTexture(gl.TEXTURE0 + UNIT.plates);
      live.want(Math.round(look.liveScreen ?? 0));
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, plates.texture);
      if (Math.round(look.material) === PRINT_MATERIAL.id) printMap.want(Math.round(look.printRegion ?? 0));
      gl.activeTexture(gl.TEXTURE0 + UNIT.printMap);
      const media = Math.round(look.material) === MEDIA_MATERIAL.id;
      if (media) mediaTiles.want();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, media ? mediaTiles.texture() : printMap.texture());
      gl.activeTexture(gl.TEXTURE0 + UNIT.lightMap);
      gl.bindTexture(gl.TEXTURE_2D, room.texture);
    },
    mediaData: (bytes, layers) => mediaTiles.data(bytes, layers),
    faceAspect: plates.faceAspect,
    liveAspect: live.aspect,
    loaded: () => loading.pending === 0 && !printMap.painting(),
    dispose() {
      loading.disposed = true;
      live.close();
      room.dispose();
      plates.dispose();
      printMap.dispose();
      mediaTiles.dispose();
    },
  };
}
