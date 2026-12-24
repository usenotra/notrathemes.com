/** How far each side of the box has moved from where it started, in pixels. */
export interface SelectionBox {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const ORIGINAL_BOX: SelectionBox = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

const MIN_WIDTH = 48;
const MIN_HEIGHT = 24;

interface DragInput {
  /** A side, a corner like "top-left", or "middle" to move the box. */
  part: string;
  from: SelectionBox;
  /** The furthest each side can go. */
  limits: SelectionBox;
  x: number;
  y: number;
  /** The size before anything moved. */
  width: number;
  height: number;
  /** Corners keep the box's proportions, like Shift in a design tool. */
  keepRatio: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Where the box ends up when a part of it is dragged by x and y. */
export function dragBox(input: DragInput): SelectionBox {
  const { part, from, limits, width, height } = input;
  if (part === "middle") {
    const x = clamp(
      input.x,
      limits.left - from.left,
      limits.right - from.right
    );
    const y = clamp(
      input.y,
      limits.top - from.top,
      limits.bottom - from.bottom
    );
    return {
      top: from.top + y,
      right: from.right + x,
      bottom: from.bottom + y,
      left: from.left + x,
    };
  }

  const oldWidth = width + from.right - from.left;
  const oldHeight = height + from.bottom - from.top;
  const isLeft = part.includes("left");
  const isTop = part.includes("top");
  const maxWidth =
    oldWidth + (isLeft ? from.left - limits.left : limits.right - from.right);
  const maxHeight =
    oldHeight + (isTop ? from.top - limits.top : limits.bottom - from.bottom);
  const changesWidth = isLeft || part.includes("right");
  const changesHeight = isTop || part.includes("bottom");

  let newWidth = changesWidth
    ? clamp(oldWidth + (isLeft ? -input.x : input.x), MIN_WIDTH, maxWidth)
    : oldWidth;
  let newHeight = changesHeight
    ? clamp(oldHeight + (isTop ? -input.y : input.y), MIN_HEIGHT, maxHeight)
    : oldHeight;
  if (input.keepRatio && changesWidth && changesHeight) {
    const scale = clamp(
      Math.max(newWidth / oldWidth, newHeight / oldHeight),
      Math.max(MIN_WIDTH / oldWidth, MIN_HEIGHT / oldHeight),
      Math.min(maxWidth / oldWidth, maxHeight / oldHeight)
    );
    newWidth = oldWidth * scale;
    newHeight = oldHeight * scale;
  }

  const wider = newWidth - oldWidth;
  const taller = newHeight - oldHeight;
  return {
    top: isTop ? from.top - taller : from.top,
    right: isLeft ? from.right : from.right + wider,
    bottom: isTop ? from.bottom : from.bottom + taller,
    left: isLeft ? from.left - wider : from.left,
  };
}
