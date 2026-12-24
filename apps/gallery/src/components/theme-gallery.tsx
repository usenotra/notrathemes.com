"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { ThemeCard } from "@/components/theme-card";
import { ThemeDialog } from "@/components/theme-dialog";
import { SITE_TITLE } from "@/constants/site";
import type { ThemeSummary } from "@/types/gallery";
import { themeTitle } from "@/utils/seo";
import { registerThemeOpener } from "@/utils/theme-opener";

const THEME_PATH = /^\/themes\/([^/]+)\/?$/;

function idFromPath(pathname: string): string | null {
  return THEME_PATH.exec(pathname)?.[1] ?? null;
}

interface ThemeGalleryProps {
  themes: ThemeSummary[];
  /** Themes that open in the dialog but get no card, like the starter. */
  extra: ThemeSummary[];
  initialId?: string;
}

/**
 * The theme cards and the theme dialog. Opening a theme puts /themes/<id> in
 * the address bar, so it can be shared, and Back closes it again.
 */
export function ThemeGallery({ themes, extra, initialId }: ThemeGalleryProps) {
  const [openId, setOpenId] = useState<string | null>(initialId ?? null);
  // Opened by its link, so it's there from the first frame instead of fading in.
  const [direct, setDirect] = useState(Boolean(initialId));
  const pushed = useRef(false);
  const trigger = useRef<HTMLElement | null>(null);
  const openedByKeyboard = useRef(false);
  const open = [...themes, ...extra].find((theme) => theme.id === openId);

  const openTheme = useEffectEvent((id: string, from?: HTMLElement) => {
    trigger.current = from ?? null;
    openedByKeyboard.current = from?.matches(":focus-visible") ?? false;
    setDirect(false);
    setOpenId(id);
    if (idFromPath(window.location.pathname) !== id) {
      window.history.pushState(null, "", `/themes/${id}`);
      pushed.current = true;
    }
  });

  const close = () => {
    if (!openId) {
      return;
    }
    setDirect(false);
    setOpenId(null);
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", "/");
    }
  };

  useEffect(() => registerThemeOpener(openTheme), []);

  useEffect(() => {
    const onPopState = () => {
      pushed.current = false;
      setDirect(false);
      setOpenId(idFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title = open ? themeTitle(open) : SITE_TITLE;
    if (!open && trigger.current) {
      trigger.current.focus({ preventScroll: true });
      // Closing with Escape would put a focus ring on a card that was clicked.
      // Tab still continues from the card after the blur.
      if (!openedByKeyboard.current) {
        trigger.current.blur();
      }
      trigger.current = null;
    }
  }, [open]);

  return (
    <>
      <ul className="m-0 grid list-none gap-x-8 gap-y-14 p-0 md:grid-cols-2">
        {themes.map((theme) => (
          <li className="grid" key={theme.id}>
            <ThemeCard theme={theme} />
          </li>
        ))}
      </ul>
      {open ? (
        <ThemeDialog direct={direct} onClose={close} theme={open} />
      ) : null}
    </>
  );
}
