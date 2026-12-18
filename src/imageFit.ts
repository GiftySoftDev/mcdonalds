import meta from "./imageMeta.json";

export interface Meta {
  w: number;
  h: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const metaOf = (file: string) => (meta as Record<string, Meta>)[file];

/**
 * Absolute style that draws an image so its VISIBLE pixels fit a box (contain), centred
 * horizontally and sitting on the bottom edge. The transparent padding spills outside the box,
 * where it is invisible.
 */
export const fitVisible = (m: Meta, boxW: number, boxH: number) => {
  const s = Math.min(boxW / (m.x1 - m.x0), boxH / (m.y1 - m.y0));
  return {
    position: "absolute" as const,
    width: m.w * s,
    height: m.h * s,
    left: (boxW - (m.x1 - m.x0) * s) / 2 - m.x0 * s,
    top: boxH - m.y1 * s,
  };
};
