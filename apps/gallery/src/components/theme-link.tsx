"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { openThemeInPlace } from "@/utils/theme-opener";

type ThemeLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  id: string;
};

/** A link to a theme. On the gallery it opens the theme's dialog instead of loading a page. */
export function ThemeLink({ id, onClick, ...props }: ThemeLinkProps) {
  return (
    <Link
      {...props}
      href={`/themes/${id}`}
      // On the gallery it opens a dialog, so there is no page to prefetch.
      prefetch={false}
      onClick={(event) => {
        onClick?.(event);
        const modified =
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        if (event.defaultPrevented || modified || event.button !== 0) {
          return;
        }
        if (openThemeInPlace(id, event.currentTarget)) {
          event.preventDefault();
        }
      }}
    />
  );
}
