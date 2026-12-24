import { describe, expect, test } from "bun:test";

import { dragBox, ORIGINAL_BOX } from "../apps/gallery/src/utils/selection-box";

const drag = (part: string, x: number, y: number, keepRatio = false) =>
  dragBox({
    part,
    x,
    y,
    keepRatio,
    from: ORIGINAL_BOX,
    limits: { top: -100, right: 100, bottom: 100, left: -100 },
    width: 200,
    height: 50,
  });

describe("dragBox", () => {
  test("a side only moves itself", () => {
    expect(drag("right", 30, 30)).toEqual({ ...ORIGINAL_BOX, right: 30 });
    expect(drag("top", 30, -30)).toEqual({ ...ORIGINAL_BOX, top: -30 });
  });

  test("a corner moves two sides, in proportion with Shift", () => {
    expect(drag("bottom-left", -20, 10)).toEqual({
      ...ORIGINAL_BOX,
      bottom: 10,
      left: -20,
    });
    expect(drag("bottom-right", 40, 0, true)).toEqual({
      ...ORIGINAL_BOX,
      right: 40,
      bottom: 10,
    });
  });

  test("the middle moves the whole box", () => {
    expect(drag("middle", 5, -5)).toEqual({
      top: -5,
      right: 5,
      bottom: -5,
      left: 5,
    });
  });

  test("it stays inside the hero and never turns inside out", () => {
    expect(drag("right", 999, 0).right).toBe(100);
    expect(drag("middle", -999, 0).left).toBe(-100);
    expect(drag("left", 999, 0).left).toBe(152);
    expect(drag("bottom", 0, -999).bottom).toBe(-26);
  });
});
