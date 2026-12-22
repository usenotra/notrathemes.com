import type { ShotPage } from "@notra-themes/core/types/theme";
import type { ReactNode } from "react";

export type Mode = "light" | "dark";

export interface DitherProps {
  className?: string;
  /** The dot color with its alpha, like #8B5CF633. */
  color?: string;
  speed?: number;
  scale?: number;
}

export interface PageHeroProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Calls to action, in a row under the subtitle. */
  children?: ReactNode;
  /** A product frame under the calls to action. */
  media?: ReactNode;
  /** Less top and bottom space, for inner pages. */
  compact?: boolean;
}

/** A theme as the gallery's client components get it. */
export interface ThemeSummary {
  id: string;
  title: string;
  tag?: string;
  description: string;
  audience: string;
  kinds: ShotPage[];
  builtin: boolean;
  snippet: string;
  install: string;
  /** Where its files go in a site. */
  targets: string[];
}

/** Opens a theme's dialog. The trigger gets focus back when it closes. */
export type ThemeOpener = (id: string, trigger?: HTMLElement) => void;
