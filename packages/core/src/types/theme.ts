import type {
  SHOT_MODES,
  SHOT_PAGES,
  THEME_KINDS,
  THEME_SOURCES,
  THEME_TOKEN_KEYS,
} from "../constants/theme";

export type ThemeTokenKey = (typeof THEME_TOKEN_KEYS)[number];
export type ThemeKind = (typeof THEME_KINDS)[number];
export type ThemeSource = (typeof THEME_SOURCES)[number];
export type ShotPage = (typeof SHOT_PAGES)[number];
export type ShotMode = (typeof SHOT_MODES)[number];

export type ThemeModeTokens = Partial<Record<ThemeTokenKey, string>>;

export interface ThemeTokens {
  light?: ThemeModeTokens;
  dark?: ThemeModeTokens;
  fonts?: { body?: string; heading?: string; code?: string };
  headingWeight?: number;
}

/** A theme.json, as usenotra/notra reads it from a theme folder. */
export interface ThemeManifest {
  $schema?: string;
  name: string;
  version?: string;
  description?: string;
  tokens?: ThemeTokens;
}

/** What the gallery shows about a theme besides its theme.json. */
export interface ThemeListing {
  title: string;
  /** Optional short label next to the title, like "Default". */
  tag?: string;
  /** One sentence on who the theme is for. */
  audience: string;
  kinds: ThemeKind[];
  /** GitHub handle of the person who made it. */
  author?: string;
}

export interface BuiltinTheme extends ThemeListing {
  manifest: ThemeManifest;
}

/** One entry of the root registry.json. */
export interface RegistryListing extends ThemeListing {
  name: string;
}

export interface RegistryIndex {
  name: string;
  homepage: string;
  items: RegistryListing[];
}

export interface RegistryFile {
  /** Path inside the theme folder, like theme.css. */
  path: string;
  /** Where the theme goes in the site, like themes/plain/theme.css. */
  target: string;
  content: string;
}

/** /r/<name>.json: everything an install needs, with the files inlined. */
export interface RegistryItem {
  name: string;
  type: "notra:theme";
  title: string;
  description: string;
  version: string;
  files: RegistryFile[];
}

export interface GalleryTheme extends ThemeListing {
  id: string;
  source: ThemeSource;
  manifest: ThemeManifest;
  version: string;
  /** The blog.json value that selects the theme. */
  themeValue: string;
  /** Registry themes only: the command that copies the theme into a site. */
  install?: string;
  /** Registry themes only: the files a site gets. */
  files?: RegistryFile[];
}
