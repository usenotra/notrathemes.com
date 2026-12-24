"use client";

import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef } from "react";

import type { SelectionBox } from "@/utils/selection-box";
import { dragBox, ORIGINAL_BOX } from "@/utils/selection-box";

/** Edges first, so the corners sit on top of them. */
const PARTS = [
  "top",
  "right",
  "bottom",
  "left",
  "top-left",
  "top-right",
  "bottom-right",
  "bottom-left",
] as const;

interface Drag {
  part: string;
  x: number;
  y: number;
  from: SelectionBox;
  /** How far each side can go before it leaves the hero. */
  limits: SelectionBox;
}

/**
 * Words in a headline, selected like in a design tool. Dragging a side or a
 * corner stretches them, dragging the middle moves them and a double click
 * puts them back. It's a toy for the pointer, so it stays out of the tab order.
 */
export function SelectedText({ children }: { children: ReactNode }) {
  const words = useRef<HTMLSpanElement>(null);
  const selection = useRef<HTMLSpanElement>(null);
  const size = useRef<HTMLSpanElement>(null);
  const box = useRef(ORIGINAL_BOX);
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);

  // Straight to the DOM: this runs on every pointer move.
  const draw = (next: SelectionBox) => {
    box.current = next;
    if (!(words.current && selection.current && size.current)) {
      return;
    }
    const { offsetWidth, offsetHeight } = words.current;
    const width = offsetWidth + next.right - next.left;
    const height = offsetHeight + next.bottom - next.top;
    words.current.style.transform = `translate(${next.left}px, ${next.top}px) scale(${width / offsetWidth}, ${height / offsetHeight})`;
    selection.current.style.inset = `${next.top}px ${-next.right}px ${-next.bottom}px ${next.left}px`;
    size.current.textContent = `${Math.round(width)} × ${Math.round(height)}`;
  };

  // The headline wraps differently at another width, so start over.
  useEffect(() => {
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        drag.current = null;
        words.current?.removeAttribute("style");
        selection.current?.removeAttribute("style");
        box.current = ORIGINAL_BOX;
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const start = (event: PointerEvent<HTMLSpanElement>) => {
    moved.current = false;
    const part = (event.target as HTMLElement).dataset.part ?? "middle";
    const hero = event.currentTarget.closest(".wash");
    // A finger on the middle scrolls the page.
    if (
      event.button !== 0 ||
      !hero ||
      (part === "middle" && event.pointerType === "touch")
    ) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging = part;
    const outer = hero.getBoundingClientRect();
    const inner = event.currentTarget.getBoundingClientRect();
    const from = box.current;
    drag.current = {
      part,
      x: event.clientX,
      y: event.clientY,
      from,
      limits: {
        top: from.top + outer.top - inner.top,
        right: from.right + outer.right - inner.right,
        bottom: from.bottom + outer.bottom - inner.bottom,
        left: from.left + outer.left - inner.left,
      },
    };
    draw(from);
  };

  const move = (event: PointerEvent<HTMLSpanElement>) => {
    if (!(drag.current && words.current)) {
      return;
    }
    const { part, x, y, from, limits } = drag.current;
    moved.current ||= event.clientX !== x || event.clientY !== y;
    draw(
      dragBox({
        part,
        from,
        limits,
        x: event.clientX - x,
        y: event.clientY - y,
        width: words.current.offsetWidth,
        height: words.current.offsetHeight,
        keepRatio: event.shiftKey,
      })
    );
  };

  const stop = () => {
    drag.current = null;
    if (selection.current) {
      delete selection.current.dataset.dragging;
    }
  };

  // The box lies over the navbar and the buttons, so a plain click goes to the link below it.
  const clickThrough = (event: MouseEvent<HTMLSpanElement>) => {
    if (moved.current) {
      return;
    }
    const link = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((element) => element.closest("a, button"))
      .find((element) => element !== null);
    link?.dispatchEvent(new window.MouseEvent("click", event.nativeEvent));
  };

  return (
    <span className="selected-text">
      <span className="selected-words" ref={words}>
        {children}
      </span>
      <span
        aria-hidden="true"
        className="selection"
        onClick={clickThrough}
        onDoubleClick={() => draw(ORIGINAL_BOX)}
        onLostPointerCapture={stop}
        onPointerDown={start}
        onPointerMove={move}
        // Firefox reports the lost capture only once the pointer moves again.
        onPointerUp={stop}
        ref={selection}
      >
        {PARTS.map((part) => (
          <span
            className={
              part.includes("-") ? "selection-handle" : "selection-edge"
            }
            data-part={part}
            key={part}
          />
        ))}
        <span className="selection-size" ref={size} />
      </span>
    </span>
  );
}
