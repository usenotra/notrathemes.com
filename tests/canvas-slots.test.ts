import { describe, expect, test } from "bun:test";

import {
  canvasSlots,
  MAX_SMALL_FRAMES,
} from "../apps/gallery/src/utils/canvas-slots";

describe("canvasSlots", () => {
  test("gives every frame its own place, in reading order", () => {
    for (let count = 0; count <= MAX_SMALL_FRAMES; count += 1) {
      const places = canvasSlots(count).map(
        ({ row, column }) => row * 10 + column
      );
      expect(new Set(places).size).toBe(count);
      expect(places).toEqual(places.toSorted((a, b) => a - b));
    }
  });

  test("centers a frame that is alone in its column", () => {
    const alone = canvasSlots(6).filter((slot) => slot.alone);
    expect(alone.map(({ column }) => column)).toEqual([1, 5]);
    expect(canvasSlots(8).some((slot) => slot.alone)).toBe(false);
  });
});
