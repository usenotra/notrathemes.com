"use client";

import Link from "next/link";

import { GitHubIcon, MoonIcon, SunIcon } from "@/components/icons";
import { NotraMark } from "@/components/notra-mark";
import {
  GITHUB_REPO,
  NOTRA_SIGNUP_URL,
  NOTRA_SITES_URL,
} from "@/constants/site";
import { useMode } from "@/hooks/use-mode";

const LINK =
  "whitespace-nowrap rounded-full px-3 py-2 text-[15px] leading-6 tracking-[-0.02em] text-foreground transition-colors hover:bg-wash-hover";

/** Floats over each page's hero wash, like the usenotra.com navbar. */
export function SiteNav() {
  const [mode, setMode] = useMode();
  const next = mode === "dark" ? "light" : "dark";
  return (
    <header className="absolute inset-x-0 top-0 z-20 px-3 pt-3 sm:px-6 sm:pt-6">
      <div className="mx-auto flex h-18 max-w-[80.9375rem] items-center gap-4 px-4 sm:px-6 lg:px-12">
        <Link
          className="font-display flex min-h-10 shrink-0 items-center gap-2 text-[1.25rem] font-medium tracking-[-0.01em]"
          href="/"
        >
          <NotraMark />
          <span className="max-[22.5rem]:sr-only">
            Notra <span className="text-ink-60">Themes</span>
          </span>
        </Link>
        <nav
          aria-label="Main"
          className="flex flex-1 items-center justify-center gap-1 max-md:hidden"
        >
          <Link className={LINK} href="/">
            Themes
          </Link>
          <Link className={LINK} href="/build">
            Make a theme
          </Link>
          <a className={LINK} href={NOTRA_SITES_URL}>
            Notra Sites
          </a>
        </nav>
        <span className="flex-1 md:hidden" />
        <div className="flex items-center gap-1">
          <a
            aria-label="notra-themes on GitHub"
            className="text-ink-75 hover:bg-wash-hover hover:text-foreground grid size-10 place-items-center rounded-full transition-colors"
            href={GITHUB_REPO}
          >
            <GitHubIcon />
          </a>
          <button
            aria-label={`Switch to ${next} mode`}
            className="text-ink-75 hover:bg-wash-hover hover:text-foreground grid size-10 cursor-pointer place-items-center rounded-full transition-colors"
            onClick={() => setMode(next)}
            type="button"
          >
            <span className="hidden dark:block">
              <SunIcon />
            </span>
            <span className="dark:hidden">
              <MoonIcon />
            </span>
          </button>
          <a className="kit-button ml-2 max-sm:hidden" href={NOTRA_SIGNUP_URL}>
            Sign Up
          </a>
        </div>
      </div>
    </header>
  );
}
