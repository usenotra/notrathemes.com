const MOVE = {
  duration: 280,
  easing: "cubic-bezier(0.23, 1, 0.32, 1)",
} as const;

function part(selection: Element, name: string): Element | null {
  return selection.querySelector(`[data-part="${name}"]`);
}

function center(element: Element | null) {
  const box = element?.getBoundingClientRect();
  return box
    ? { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    : { x: 0, y: 0 };
}

/** The corners as drawn right now, so a move can start in the middle of another. */
function corners(selection: Element) {
  return {
    start: center(part(selection, "top-left")),
    end: center(part(selection, "bottom-right")),
  };
}

/** Glides the outline and handles from one frame's selection to another's, with transforms only. */
export function moveSelection(from: Element, to: Element) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const old = corners(from);
  for (const animation of to.getAnimations({ subtree: true })) {
    animation.cancel();
  }
  const next = corners(to);
  const left = old.start.x - next.start.x;
  const top = old.start.y - next.start.y;
  const right = old.end.x - next.end.x;
  const bottom = old.end.y - next.end.y;
  const scaleX = (old.end.x - old.start.x) / (next.end.x - next.start.x);
  const scaleY = (old.end.y - old.start.y) / (next.end.y - next.start.y);
  const starts = {
    top: `translate(${left}px, ${top}px) scaleX(${scaleX})`,
    bottom: `translate(${left}px, ${bottom}px) scaleX(${scaleX})`,
    left: `translate(${left}px, ${top}px) scaleY(${scaleY})`,
    right: `translate(${right}px, ${top}px) scaleY(${scaleY})`,
    "top-left": `translate(${left}px, ${top}px)`,
    "top-right": `translate(${right}px, ${top}px)`,
    "bottom-right": `translate(${right}px, ${bottom}px)`,
    "bottom-left": `translate(${left}px, ${bottom}px)`,
  };
  for (const [name, transform] of Object.entries(starts)) {
    part(to, name)?.animate([{ transform }, { transform: "none" }], MOVE);
  }
}
