"use client";

import { SHOT_MODES, SHOT_PAGES } from "@notra-themes/core/constants/theme";
import type { ShotPage } from "@notra-themes/core/types/theme";
import { cn } from "cn";
import Image from "next/image";
import { useState } from "react";

import type { Mode } from "@/types/gallery";

interface ThemePreviewProps {
  id: string;
  title: string;
  page: ShotPage;
  mode: Mode;
}

/**
 * The dialog's screenshot. Every page in both modes is stacked in one cell, so
 * switching only changes which one is visible. The rest load once the first
 * has.
 */
export function ThemePreview({ id, title, page, mode }: ThemePreviewProps) {
  const [ready, setReady] = useState(false);
  return (
    <div className="shot product-frame theme-dialog-shot grid">
      {SHOT_PAGES.flatMap((shotPage) =>
        SHOT_MODES.map((shotMode) => {
          const shown = shotPage === page && shotMode === mode;
          if (!(shown || ready)) {
            return null;
          }
          return (
            <Image
              alt={`The ${title} theme's ${shotPage} page in ${shotMode} mode`}
              className={cn("[grid-area:1/1]", !shown && "invisible")}
              height={1120}
              key={`${shotPage}-${shotMode}`}
              loading={shown ? undefined : "eager"}
              onLoad={shown ? () => setReady(true) : undefined}
              preload={shown && !ready}
              sizes="(min-width: 72rem) 66rem, 100vw"
              src={`/shots/${id}/${shotPage}-${shotMode}.jpg`}
              width={1280}
            />
          );
        })
      )}
    </div>
  );
}
