/** A small frame's place on the hero canvas, from column 1 and row 1. */
export interface CanvasSlot {
  column: number;
  row: number;
  alone?: boolean;
}

/** The small frames' places around the big one in column 3, nearest first. */
const SLOTS: CanvasSlot[] = [
  { column: 2, row: 1 },
  { column: 4, row: 1 },
  { column: 2, row: 2 },
  { column: 4, row: 2 },
  { column: 1, row: 1 },
  { column: 5, row: 1 },
  { column: 1, row: 2 },
  { column: 5, row: 2 },
];

export const MAX_SMALL_FRAMES = SLOTS.length;

/** Places for a number of small frames, in reading order. A frame alone in its column gets the middle of it. */
export function canvasSlots(count: number): CanvasSlot[] {
  const used = SLOTS.slice(0, count);
  return used
    .toSorted((a, b) => a.row - b.row || a.column - b.column)
    .map((slot) => ({
      ...slot,
      alone: used.filter(({ column }) => column === slot.column).length === 1,
    }));
}
