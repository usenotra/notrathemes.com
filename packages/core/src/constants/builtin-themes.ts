import type { BuiltinTheme } from "../types/theme";
import { THEME_SCHEMA_URL } from "./theme";

/**
 * The themes that ship with the Notra Sites renderer, from usenotra/notra
 * packages/sites-core/src/constants/site-themes.ts. Every other theme is a
 * folder in registry/ that a site copies in.
 */
export const BUILTIN_THEMES: Record<string, BuiltinTheme> = {
  notra: {
    title: "Notra",
    tag: "Default",
    audience: "Sites that set no theme get this one.",
    kinds: ["blog", "changelog"],
    manifest: {
      $schema: THEME_SCHEMA_URL,
      name: "notra",
      version: "1.0.0",
      description: "The Notra Sites theme.",
      tokens: {},
    },
  },
};
