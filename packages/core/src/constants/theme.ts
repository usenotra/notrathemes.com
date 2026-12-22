export const THEME_SCHEMA_URL = "https://usenotra.com/schemas/theme.json";
export const THEME_MANIFEST_FILE = "theme.json";
export const THEME_NAME = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
export const SEMVER = /^\d+\.\d+\.\d+$/;

/** Color tokens a theme sets per mode, named as in Notra UI and shadcn/ui. */
export const THEME_TOKEN_KEYS = [
  "background",
  "foreground",
  "card",
  "muted",
  "muted-foreground",
  "border",
  "success",
  "warning",
  "info",
  "destructive",
] as const;

export const THEME_KINDS = ["blog", "changelog"] as const;
export const THEME_SOURCES = ["built-in", "registry"] as const;

/** Names a registry theme can't take: the built-ins and the registry catalog file. */
export const RESERVED_THEME_NAMES = ["index", "notra"] as const;

/** Files of a theme folder that a site gets. README.md stays in the gallery. */
export const THEME_CSS_FILE = /^[a-z0-9-]+\.css$/;
export const THEME_README_FILE = "README.md";

export const GITHUB_REPO = "https://github.com/usenotra/notra-themes";
export const REGISTRY_HOMEPAGE = "https://notrathemes.com";
/** The dashboard link that adds a theme to one of your sites. */
export const INSTALL_URL = "https://app.usenotra.com/themes/install";

/** Pages and modes every theme has a screenshot of, in apps/gallery/public/shots/<id>/. */
export const SHOT_PAGES = ["blog", "changelog", "post", "blocks"] as const;
/** Where each of those pages is on a theme's demo site. */
export const SHOT_PATHS = {
  blog: "/blog",
  changelog: "/changelog",
  post: "/blog/how-google-picks-links-in-ai-overviews-and-ai-mode",
  blocks: "/blog/every-block-a-notra-post-can-use",
} as const satisfies Record<(typeof SHOT_PAGES)[number], string>;
export const SHOT_MODES = ["light", "dark"] as const;
