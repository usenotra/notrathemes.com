"use client";

import { SHOT_PATHS } from "@notra-themes/core/constants/theme";
import type { ShotPage } from "@notra-themes/core/types/theme";
import { useLayoutEffect, useRef, useState } from "react";

import { ButtonLink } from "@/components/button";
import { CopyCommand } from "@/components/copy-command";
import { CloseIcon, ExternalIcon } from "@/components/icons";
import { SegmentedControl } from "@/components/segmented-control/components/segmented-control";
import { ThemePreview } from "@/components/theme-preview";
import {
  DEMO_MODE_STORAGE_KEY,
  GITHUB_REPO,
  INSTALL_URL,
} from "@/constants/site";
import { useHydrated } from "@/hooks/use-hydrated";
import { useMode } from "@/hooks/use-mode";
import type { Mode, ThemeSummary } from "@/types/gallery";

const PAGE_OPTIONS = [
  { value: "blog", label: "Blog" },
  { value: "changelog", label: "Changelog" },
  { value: "post", label: "Post" },
  { value: "blocks", label: "Blocks" },
] as const;

const MODE_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

const LABEL = "text-ink-60 m-0 text-[13px] font-medium";

interface ThemeDialogProps {
  theme: ThemeSummary;
  /** Opened by its link: no entrance animation. */
  direct: boolean;
  onClose: () => void;
}

/** The demos share this origin, so they open in the mode you were looking at. */
function openDemoIn(mode: Mode) {
  localStorage.setItem(DEMO_MODE_STORAGE_KEY, mode);
}

/** One theme over the gallery: its pages in light and dark, and how to install it. Fits the screen without scrolling. */
export function ThemeDialog({ theme, direct, onClose }: ThemeDialogProps) {
  const [closing, setClosing] = useState(false);
  const close = () => setClosing(true);
  const ref = useRef<HTMLDialogElement>(null);
  const [siteMode] = useMode();
  const [mode, setMode] = useState<Mode | null>(null);
  const hydrated = useHydrated();
  // Start on the page the card shows, so the screenshot carries over.
  const [page, setPage] = useState<ShotPage>("blog");
  const source = `${GITHUB_REPO}/tree/main/registry/${theme.id}`;
  const demo = `/demo/${theme.id}${SHOT_PATHS[page]}`;
  const titleId = `theme-${theme.id}-title`;

  // A /themes/<id> page renders the dialog open, so it shows before hydration.
  // Here it becomes modal: focus moves in, and the page behind goes inert.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) {
      return;
    }
    if (dialog.open) {
      dialog.close();
    }
    dialog.showModal();
    // Focus the dialog, not the close button, so no focus ring shows on open.
    dialog.focus();
  }, []);

  return (
    <dialog
      aria-labelledby={titleId}
      className="theme-dialog"
      data-closing={closing ? "" : undefined}
      data-direct={direct ? "" : undefined}
      onAnimationEnd={(event) => {
        // The panel's exit animation has run; now the dialog can go.
        if (event.animationName === "theme-dialog-out") {
          onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={(event) => {
        // Reopening it as a modal above fires a close event too; skip that one.
        if (!event.currentTarget.open) {
          onClose();
        }
      }}
      open
      ref={ref}
      tabIndex={-1}
    >
      <div className="theme-dialog-panel">
        <aside className="flex flex-col gap-5 lg:order-last">
          <div className="flex items-start justify-between gap-4">
            <h2
              className="font-display m-0 text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[2rem]"
              id={titleId}
            >
              {theme.title}
            </h2>
            <button
              aria-label="Close"
              className="text-ink-75 hover:bg-wash-hover hover:text-foreground -mt-0.5 -mr-2 grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition-colors"
              onClick={close}
              type="button"
            >
              <CloseIcon />
            </button>
          </div>
          <p className="text-ink-75 m-0 text-[15px] leading-6 text-pretty">
            {theme.description} {theme.audience}
          </p>
          {theme.builtin ? (
            <div className="grid gap-2">
              <p className={LABEL}>
                Every site starts with this theme. To switch back, set this in
                blog.json:
              </p>
              <CopyCommand command={theme.snippet} />
            </div>
          ) : (
            <>
              <div className="grid gap-3">
                <ButtonLink
                  className="w-full"
                  href={`${INSTALL_URL}/${theme.id}`}
                >
                  Install in Notra
                </ButtonLink>
                <ButtonLink className="w-full" href={source} variant="light">
                  View the source
                </ButtonLink>
              </div>
              <div className="theme-dialog-command grid min-w-0 gap-2">
                {/* Inset like the command's text, which the pill pads by 1.25rem. */}
                <p className={`${LABEL} pl-5`}>
                  Or run this in your site's repository
                </p>
                <CopyCommand command={theme.install} />
              </div>
            </>
          )}
          <div className="mt-auto max-lg:hidden">
            <ButtonLink
              aria-label={`Open the demo of ${theme.title} in a new tab`}
              className="w-full"
              href={demo}
              onClick={() => openDemoIn(mode ?? siteMode)}
              rel="noopener"
              target="_blank"
              variant="light"
            >
              Open the demo
              <ExternalIcon />
            </ButtonLink>
          </div>
        </aside>

        <section
          aria-label={`${theme.title} preview`}
          className="theme-dialog-preview grid grid-rows-[auto_minmax(0,1fr)] content-start gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl
              aria-label="Page"
              onValueChange={setPage}
              options={PAGE_OPTIONS}
              value={page}
            />
            {hydrated ? (
              <SegmentedControl
                aria-label="Mode"
                className="theme-dialog-modes"
                onValueChange={setMode}
                options={MODE_OPTIONS}
                value={mode ?? siteMode}
              />
            ) : (
              // Both states, so CSS shows the right one before the code loads.
              MODE_OPTIONS.map(({ value }) => (
                <div
                  className={
                    value === "dark" ? "hidden dark:block" : "dark:hidden"
                  }
                  key={value}
                >
                  <SegmentedControl
                    aria-label="Mode"
                    className="theme-dialog-modes"
                    onValueChange={setMode}
                    options={MODE_OPTIONS}
                    value={value}
                  />
                </div>
              ))
            )}
          </div>
          <a
            aria-label={`Open the ${theme.title} demo in a new tab`}
            className="block"
            href={demo}
            onClick={() => openDemoIn(mode ?? siteMode)}
            rel="noopener"
            target="_blank"
          >
            <ThemePreview
              id={theme.id}
              mode={mode}
              page={page}
              title={theme.title}
              version={theme.version}
            />
          </a>
        </section>
      </div>
      {/* Behind the panel and after it, so focus starts in the panel. */}
      <button
        aria-hidden="true"
        className="fixed inset-0 -z-10 cursor-default"
        onClick={close}
        tabIndex={-1}
        type="button"
      />
    </dialog>
  );
}
