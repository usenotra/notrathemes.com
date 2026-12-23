"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";

import { CursorIcon } from "@/components/icons";
import { Selection } from "@/components/selection";
import { ThemeLink } from "@/components/theme-link";
import { ThemeShot } from "@/components/theme-shot";
import type { ThemeSummary } from "@/types/gallery";
import type { CanvasSlot } from "@/utils/canvas-slots";
import { canvasSlots, MAX_SMALL_FRAMES } from "@/utils/canvas-slots";
import { moveSelection } from "@/utils/move-selection";

const YOURS = "your-theme";

interface CanvasFrameProps {
  selected: boolean;
  slot?: CanvasSlot;
  children: ReactNode;
}

function CanvasFrame({ selected, slot, children }: CanvasFrameProps) {
  return (
    <li
      className="canvas-frame"
      data-alone={slot?.alone ? "" : undefined}
      data-big={slot ? undefined : ""}
      data-selected={selected ? "" : undefined}
      style={
        slot &&
        ({ "--column": slot.column, "--row": slot.row } as CSSProperties)
      }
    >
      {children}
    </li>
  );
}

/** The themes as frames on a design canvas, with one selected. The rest of the list is in the gallery below. */
export function HeroCanvas({ themes }: { themes: ThemeSummary[] }) {
  const featured = themes[Math.floor(themes.length / 2)];
  const small = themes
    .filter((theme) => theme !== featured)
    .slice(0, MAX_SMALL_FRAMES - 1);
  const slots = canvasSlots(small.length + 1);
  const [selectedId, setSelectedId] = useState(featured?.id ?? YOURS);
  const canvas = useRef<HTMLUListElement>(null);

  const select = (id: string, frame: HTMLElement) => {
    if (id === selectedId) {
      return;
    }
    const from = canvas.current?.querySelector("[data-selected] .selection");
    const to = frame.querySelector(".selection");
    if (from && to) {
      moveSelection(from, to);
    }
    setSelectedId(id);
  };

  const themeFrame = (theme: ThemeSummary, slot?: CanvasSlot) => (
    <CanvasFrame key={theme.id} selected={theme.id === selectedId} slot={slot}>
      <ThemeLink
        className="canvas-link"
        id={theme.id}
        onFocus={(event) => select(theme.id, event.currentTarget)}
        onPointerEnter={(event) => select(theme.id, event.currentTarget)}
        scroll={false}
      >
        <span className="canvas-label">
          {theme.title}
          <span className="sr-only"> theme</span>
        </span>
        <span className="canvas-surface">
          <ThemeShot
            decorative
            eager
            id={theme.id}
            page="blog"
            priority={!slot}
            sizes={
              slot
                ? "(min-width: 64rem) 13rem, 10rem"
                : "(min-width: 64rem) 30rem, 18.5rem"
            }
            title={theme.title}
          />
          <Selection pill={`Open ${theme.title}`} />
        </span>
      </ThemeLink>
    </CanvasFrame>
  );

  return (
    <ul aria-label="Theme previews" className="canvas" ref={canvas}>
      {featured ? themeFrame(featured) : null}
      {small.map((theme, index) => themeFrame(theme, slots[index]))}
      <CanvasFrame selected={selectedId === YOURS} slot={slots.at(-1)}>
        <Link
          className="canvas-link"
          href="/build"
          onFocus={(event) => select(YOURS, event.currentTarget)}
          onPointerEnter={(event) => select(YOURS, event.currentTarget)}
        >
          <span aria-hidden="true" className="canvas-label">
            Untitled
          </span>
          <span className="canvas-surface canvas-empty">
            Your theme here
            <Selection pill="Make a theme" />
          </span>
        </Link>
        <span aria-hidden="true" className="canvas-cursor">
          <CursorIcon />
          <span>You</span>
        </span>
      </CanvasFrame>
    </ul>
  );
}
