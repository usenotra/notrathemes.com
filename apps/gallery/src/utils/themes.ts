import type { GalleryTheme } from "@notra-themes/core/types/theme";

import { THEMES } from "@/data/themes.gen";
import type { ThemeSummary } from "@/types/gallery";

export function findTheme(id: string | undefined): GalleryTheme | undefined {
  return id ? THEMES.find((theme) => theme.id === id) : undefined;
}

/** Registry themes to pick from, without the starter, which is for building one. */
export function pickableThemes(): GalleryTheme[] {
  return THEMES.filter(
    (theme) => theme.source === "registry" && theme.id !== "starter"
  );
}

/** What a site writes in blog.json to use the theme. */
export function themeSnippet(theme: { themeValue: string }): string {
  return `"theme": "${theme.themeValue}"`;
}

/** What the browser needs to show a theme: no file contents. */
export function summarize(theme: GalleryTheme): ThemeSummary {
  return {
    id: theme.id,
    title: theme.title,
    version: theme.manifest.version ?? "",
    tag: theme.tag,
    description: theme.manifest.description ?? "",
    audience: theme.audience,
    kinds: theme.kinds,
    builtin: theme.source === "built-in",
    snippet: themeSnippet(theme),
    install: theme.install ?? "",
    targets: theme.files?.map((file) => file.target) ?? [],
  };
}
