import { useCallback, useSyncExternalStore } from "react";

import { MODE_STORAGE_KEY } from "@/constants/site";
import type { Mode } from "@/types/gallery";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function currentMode(): Mode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/** Light or dark. The server renders light; the inline script in __root sets the real mode before paint. */
export function useMode(): [Mode, (mode: Mode) => void] {
  const mode = useSyncExternalStore<Mode>(
    subscribe,
    currentMode,
    () => "light"
  );
  const setMode = useCallback((next: Mode) => {
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the mode still applies to this page.
    }
    for (const listener of listeners) {
      listener();
    }
  }, []);
  return [mode, setMode];
}
