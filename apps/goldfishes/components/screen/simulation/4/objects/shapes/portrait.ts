// Portrait loading: a face's images fetched and decoded, in a worker, into what the head sculpt reads.

import type { FaceEntry } from "./face-table.ts";
import type { Portrait } from "./head-sculpt.ts";

/** An image's RGBA pixels, fetched and decoded off the main thread (a worker has fetch, createImageBitmap and OffscreenCanvas). */
async function pixelsOf(file: string) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const { width, height } = bitmap;
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("no 2d context");
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  return { width, height, pixels: context.getImageData(0, 0, width, height).data };
}

/** One channel of an image the portrait's size, 0–1 (null if it cannot be read or does not match). */
async function channelOf(file: string | undefined, width: number, height: number) {
  if (!file) return null;
  const image = await pixelsOf(file).catch(() => null);
  if (!image || image.width !== width || image.height !== height) return null;
  const values = new Float32Array(width * height);
  for (let at = 0; at < values.length; at += 1) values[at] = image.pixels[at * 4]! / 255;
  return values;
}

/** A face's portrait decoded: its luminance and its head's matte. */
export async function loadPortrait(face: FaceEntry): Promise<Portrait> {
  const { width, height, pixels } = await pixelsOf(face.file);
  const luminance = new Float32Array(width * height);
  for (let at = 0; at < luminance.length; at += 1) {
    luminance[at] = (0.2126 * pixels[at * 4]! + 0.7152 * pixels[at * 4 + 1]! + 0.0722 * pixels[at * 4 + 2]!) / 255;
  }
  const mask = await channelOf(face.mask, width, height);
  return { width, height, luminance, mask };
}
