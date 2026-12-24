"use client";

import { SHOT_MODES, SHOT_PAGES } from "@notra-themes/core/constants/theme";
import type { ShotPage } from "@notra-themes/core/types/theme";
import { cn } from "cn";
import Image from "next/image";
import { useState } from "react";

import type { Mode } from "@/types/gallery";
import { shotUrl } from "@/utils/shot-url";

interface ThemePreviewProps {
  id: string;
  title: string;
  version: string;
  page: ShotPage;
  /** Null follows the site's mode. */
  mode: Mode | null;
}

const SITE_MODE_CLASS = {
  light: "dark:invisible",
  dark: "invisible dark:visible",
};

/**
 * The dialog's screenshot. Every page in both modes is stacked in one cell, so
 * switching only changes which one is visible. The rest load once the first
 * has.
 */
export function ThemePreview({
  id,
  title,
  version,
  page,
  mode,
}: ThemePreviewProps) {
  const [ready, setReady] = useState(false);
  return (
    <div className="shot product-frame theme-dialog-shot grid">
      {SHOT_PAGES.flatMap((shotPage) =>
        SHOT_MODES.map((shotMode) => {
          const shown = shotPage === page && (!mode || shotMode === mode);
          if (!(shown || ready)) {
            return null;
          }
          return (
            <Image
              alt={`The ${title} theme's ${shotPage} page in ${shotMode} mode`}
              className={cn(
                "[grid-area:1/1]",
                shown ? !mode && SITE_MODE_CLASS[shotMode] : "invisible"
              )}
              height={1120}
              key={`${shotPage}-${shotMode}`}
              fetchPriority={shown ? "high" : undefined}
              loading="eager"
              onLoad={shown ? () => setReady(true) : undefined}
              sizes="(min-width: 72rem) 66rem, 100vw"
              src={shotUrl({ id, version, page: shotPage, mode: shotMode })}
              width={1280}
            />
          );
        })
      )}
    </div>
  );
}
