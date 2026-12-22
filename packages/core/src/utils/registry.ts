import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { BUILTIN_THEMES } from "../constants/builtin-themes";
import {
  RESERVED_THEME_NAMES,
  THEME_CSS_FILE,
  THEME_MANIFEST_FILE,
} from "../constants/theme";
import type {
  GalleryTheme,
  RegistryFile,
  RegistryIndex,
  RegistryItem,
  RegistryListing,
  ThemeManifest,
} from "../types/theme";

export const REGISTRY_INDEX_FILE = "registry.json";
const DEFAULT_VERSION = "1.0.0";

/** Files of a theme folder that a site gets: the manifest and the stylesheets. */
export function isThemeFile(name: string): boolean {
  return name === THEME_MANIFEST_FILE || THEME_CSS_FILE.test(name);
}

/** Why a registry theme can't use this name, or undefined when it can. */
export function reservedNameProblem(name: string): string | undefined {
  if ((RESERVED_THEME_NAMES as readonly string[]).includes(name)) {
    return `"${name}" is reserved. Pick another name.`;
  }
  if (name in BUILTIN_THEMES) {
    return `"${name}" is a built-in theme. Pick another name.`;
  }
  return undefined;
}

export async function readRegistryIndex(
  registryDir: string
): Promise<RegistryIndex> {
  const raw = await readFile(join(registryDir, REGISTRY_INDEX_FILE), "utf8");
  return JSON.parse(raw) as RegistryIndex;
}

/** Theme folders in registry/, whether or not registry.json lists them. */
export async function listThemeFolders(registryDir: string): Promise<string[]> {
  const entries = await readdir(registryDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export async function readThemeFiles(
  registryDir: string,
  name: string
): Promise<RegistryFile[]> {
  const dir = join(registryDir, name);
  const names = (await readdir(dir)).filter(isThemeFile).sort((a, b) => {
    if (a === THEME_MANIFEST_FILE) {
      return -1;
    }
    if (b === THEME_MANIFEST_FILE) {
      return 1;
    }
    return a.localeCompare(b);
  });
  return Promise.all(
    names.map(async (path) => ({
      path,
      target: `themes/${name}/${path}`,
      content: await readFile(join(dir, path), "utf8"),
    }))
  );
}

export function manifestOf(files: RegistryFile[]): ThemeManifest {
  const file = files.find((entry) => entry.path === THEME_MANIFEST_FILE);
  if (!file) {
    throw new Error(`Missing ${THEME_MANIFEST_FILE}`);
  }
  return JSON.parse(file.content) as ThemeManifest;
}

export function registryItem(
  listing: RegistryListing,
  files: RegistryFile[]
): RegistryItem {
  const manifest = manifestOf(files);
  return {
    name: listing.name,
    type: "notra:theme",
    title: listing.title,
    description: manifest.description ?? "",
    version: manifest.version ?? DEFAULT_VERSION,
    files,
  };
}

export interface BuiltRegistry {
  index: RegistryIndex & {
    items: (RegistryListing & { version: string; url: string })[];
  };
  items: RegistryItem[];
  gallery: GalleryTheme[];
}

/** Reads registry/ and returns the /r outputs plus the gallery's theme list. */
export async function buildRegistry(
  registryDir: string
): Promise<BuiltRegistry> {
  const index = await readRegistryIndex(registryDir);
  const items: RegistryItem[] = [];
  const registryThemes: GalleryTheme[] = [];
  for (const listing of index.items) {
    const problem = reservedNameProblem(listing.name);
    if (problem) {
      throw new Error(`registry/${REGISTRY_INDEX_FILE}: ${problem}`);
    }
    const files = await readThemeFiles(registryDir, listing.name);
    const item = registryItem(listing, files);
    items.push(item);
    const { name, ...rest } = listing;
    registryThemes.push({
      ...rest,
      id: name,
      source: "registry",
      manifest: manifestOf(files),
      version: item.version,
      themeValue: `./themes/${name}`,
      install: `npx notra themes add ${name}`,
      files,
    });
  }
  const builtins: GalleryTheme[] = Object.entries(BUILTIN_THEMES).map(
    ([id, theme]) => ({
      ...theme,
      id,
      source: "built-in",
      version: theme.manifest.version ?? DEFAULT_VERSION,
      themeValue: id,
    })
  );
  return {
    index: {
      ...index,
      items: index.items.map((listing, position) => ({
        ...listing,
        version: items[position]?.version ?? DEFAULT_VERSION,
        url: `${index.homepage}/r/${listing.name}.json`,
      })),
    },
    items,
    gallery: [...registryThemes, ...builtins],
  };
}
