import type { ThemeOpener } from "@/types/gallery";

let opener: ThemeOpener | undefined;

/** The gallery registers here, so theme links elsewhere on the page open its dialog. */
export function registerThemeOpener(next: ThemeOpener) {
  opener = next;
  return () => {
    if (opener === next) {
      opener = undefined;
    }
  };
}

/** Opens the dialog in place. False when there's no gallery on the page. */
export function openThemeInPlace(id: string, trigger?: HTMLElement): boolean {
  if (!opener) {
    return false;
  }
  opener(id, trigger);
  return true;
}
