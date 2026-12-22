"use client";

import { Dithering } from "@paper-design/shaders-react";
import { cn } from "cn";
import { useState, useSyncExternalStore } from "react";

import type { DitherProps } from "@/types/gallery";

const noop = () => () => {};

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true
  );
}

/** The violet wave dither from usenotra.com. It renders after hydration and fades in. */
export function Dither({
  className,
  color = "#8B5CF633",
  speed = 0.53,
  scale = 0.53,
}: DitherProps) {
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(false);
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      {hydrated ? (
        <Dithering
          className={cn(
            "h-full w-full transition-opacity duration-500 motion-reduce:transition-none",
            shown ? "opacity-100" : "opacity-0"
          )}
          colorBack="#00000000"
          colorFront={color}
          fit="cover"
          onLoad={() => setShown(true)}
          ref={(node) => {
            if (node) {
              requestAnimationFrame(() => setShown(true));
            }
          }}
          scale={scale}
          shape="wave"
          size={2.9}
          speed={reduced ? 0 : speed}
          type="4x4"
        />
      ) : null}
    </div>
  );
}
