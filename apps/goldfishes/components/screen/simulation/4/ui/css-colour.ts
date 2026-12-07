/** A colour of three 0–1 channels as a CSS `rgb()`. */
export const cssRgb = (colour: readonly [number, number, number]) => `rgb(${colour.map((value) => Math.round(value * 255)).join(",")})`;
