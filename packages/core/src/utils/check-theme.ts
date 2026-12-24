import { lstat, readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

import { BUILTIN_THEMES } from "../constants/builtin-themes";
import { CSS_STRING, FILE_FUNCTION } from "../constants/css-contract";
import {
  HIDDEN_CHARACTER,
  MAX_THEME_BYTES,
  MAX_THEME_FILES,
  PLACEHOLDER,
  THEME_MANIFEST_FILE,
} from "../constants/theme";
import type { ThemeIssue } from "../types/check";
import type { RegistryIndex } from "../types/theme";
import { checkThemeCss } from "./css-contract";
import { catalogProblems } from "./listing";
import {
  isThemeFile,
  readRegistryIndex,
  REGISTRY_INDEX_FILE,
  reservedNameProblem,
} from "./registry";
import { checkManifest, compileThemeSchema } from "./theme-schema";

type Validator = ReturnType<typeof compileThemeSchema>;

/** Links and folders could point the build at files outside the theme. */
async function notFiles(dir: string, names: string[]): Promise<string[]> {
  const stats = await Promise.all(names.map((name) => lstat(join(dir, name))));
  return names.filter((_, index) => !stats[index]?.isFile());
}

/** Colors, fonts and the description end up in every site that installs the theme. */
function manifestTextIssues(manifest: unknown, file: string): ThemeIssue[] {
  const issues: ThemeIssue[] = [];
  const visit = (value: unknown, path: string) => {
    if (typeof value === "string") {
      if (HIDDEN_CHARACTER.test(value)) {
        issues.push({
          file,
          rule: "text",
          message: `${path} has hidden characters.`,
        });
      }
      if (
        path.startsWith("/tokens") &&
        (FILE_FUNCTION.test(value) ||
          /[\\;{}"']/.test(value.replace(CSS_STRING, "")))
      ) {
        issues.push({
          file,
          rule: "css/no-files",
          message: `${path} must be a color or a font stack, with every quote closed.`,
        });
      }
    } else if (typeof value === "object" && value !== null) {
      for (const [key, child] of Object.entries(value)) {
        visit(child, `${path}/${key}`);
      }
    }
  };
  visit(manifest, "");
  return issues;
}

/** Checks one theme folder: theme.json against the schema, every *.css against the contract. */
export async function checkThemeFolder(
  dir: string,
  validate: Validator,
  root: string
): Promise<ThemeIssue[]> {
  const folder = dir.split("/").filter(Boolean).at(-1) ?? "";
  // Finder leaves .DS_Store behind; it never reaches a site.
  const names = (await readdir(dir)).filter((name) => name !== ".DS_Store");
  const issues: ThemeIssue[] = [];
  const links = await notFiles(dir, names);
  if (links.length > 0) {
    // Stop here: reading a link would follow it.
    return links.map((name) => ({
      file: relative(root, join(dir, name)),
      rule: "files",
      message: "A theme folder holds plain files only, no links or folders.",
    }));
  }
  const reserved = reservedNameProblem(folder);
  if (reserved) {
    issues.push({ file: relative(root, dir), rule: "name", message: reserved });
  }
  for (const name of names) {
    if (!(isThemeFile(name) || name === "README.md")) {
      issues.push({
        file: relative(root, join(dir, name)),
        rule: "files",
        message:
          "A theme folder holds theme.json, *.css (lowercase, dashes) and README.md. Fonts and images go in the site's public/ folder.",
      });
    }
  }
  if (!names.includes("README.md")) {
    issues.push({
      file: relative(root, dir),
      rule: "readme",
      message:
        "Missing README.md. Say who the theme is for and what it changes.",
    });
  }
  for (const name of names) {
    const path = join(dir, name);
    if (PLACEHOLDER.test(await readFile(path, "utf8"))) {
      issues.push({
        file: relative(root, path),
        rule: "placeholder",
        message: `Still has text from "bun run new". Describe your theme there.`,
      });
    }
  }
  const manifestPath = join(dir, THEME_MANIFEST_FILE);
  const manifestFile = relative(root, manifestPath);
  if (names.includes(THEME_MANIFEST_FILE)) {
    let manifest: unknown;
    try {
      manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    } catch (error) {
      issues.push({
        file: manifestFile,
        rule: "json",
        message: error instanceof Error ? error.message : String(error),
      });
    }
    if (manifest !== undefined) {
      issues.push(
        ...checkManifest(manifest, validate, manifestFile),
        ...manifestTextIssues(manifest, manifestFile)
      );
      const name = (manifest as { name?: unknown }).name;
      if (typeof name === "string" && name !== folder) {
        issues.push({
          file: manifestFile,
          rule: "name",
          message: `name is "${name}" but the folder is "${folder}". They must match.`,
        });
      }
    }
  } else {
    issues.push({
      file: relative(root, dir),
      rule: "manifest",
      message: `Missing ${THEME_MANIFEST_FILE}.`,
    });
  }
  let bytes = 0;
  for (const name of names.filter(isThemeFile).sort()) {
    const path = join(dir, name);
    const text = await readFile(path, "utf8");
    bytes += Buffer.byteLength(text);
    if (name.endsWith(".css")) {
      issues.push(...checkThemeCss(text, relative(root, path), folder));
    }
  }
  if (bytes > MAX_THEME_BYTES || names.length > MAX_THEME_FILES) {
    issues.push({
      file: relative(root, dir),
      rule: "size",
      message: `A theme can have ${MAX_THEME_BYTES / 1024} KB in ${MAX_THEME_FILES} files. Most need less than 20 KB.`,
    });
  }
  return issues;
}

export interface CheckOptions {
  root: string;
  registryDir: string;
  schemaPath: string;
}

export interface CheckResult {
  checked: string[];
  issues: ThemeIssue[];
}

/** Checks every registry theme folder and the built-in manifests. */
export async function checkThemes(options: CheckOptions): Promise<CheckResult> {
  const schema = JSON.parse(
    await readFile(options.schemaPath, "utf8")
  ) as object;
  const validate = compileThemeSchema(schema);
  const entries = await readdir(options.registryDir, { withFileTypes: true });
  const checked: string[] = [];
  const issues: ThemeIssue[] = [];
  const folders = entries
    .filter((item) => item.isDirectory())
    .map((item) => item.name);
  for (const entry of entries) {
    if (
      !(
        entry.isDirectory() ||
        entry.name === REGISTRY_INDEX_FILE ||
        entry.name === ".DS_Store"
      )
    ) {
      issues.push({
        file: relative(options.root, join(options.registryDir, entry.name)),
        rule: "files",
        message: "registry/ holds theme folders and registry.json.",
      });
    }
  }
  for (const name of folders) {
    const dir = join(options.registryDir, name);
    checked.push(relative(options.root, dir));
    issues.push(...(await checkThemeFolder(dir, validate, options.root)));
  }
  const indexFile = relative(
    options.root,
    join(options.registryDir, REGISTRY_INDEX_FILE)
  );
  let items: RegistryIndex["items"] = [];
  try {
    ({ items } = await readRegistryIndex(options.registryDir));
  } catch (error) {
    issues.push({
      file: indexFile,
      rule: "json",
      message: error instanceof Error ? error.message : String(error),
    });
    return { checked, issues };
  }
  const listed = items.map((item) => item.name);
  for (const message of catalogProblems(items)) {
    issues.push({ file: indexFile, rule: "registry", message });
  }
  for (const name of folders.filter((folder) => !listed.includes(folder))) {
    issues.push({
      file: indexFile,
      rule: "registry",
      message: `registry/${name}/ is not listed. Add it to registry.json.`,
    });
  }
  for (const name of listed.filter((item) => !folders.includes(item))) {
    issues.push({
      file: indexFile,
      rule: "registry",
      message: `"${name}" is listed but registry/${name}/ doesn't exist.`,
    });
  }
  const duplicates = listed.filter(
    (name, index) => listed.indexOf(name) !== index
  );
  for (const name of new Set(duplicates)) {
    issues.push({
      file: indexFile,
      rule: "registry",
      message: `"${name}" is listed twice.`,
    });
  }
  for (const [id, theme] of Object.entries(BUILTIN_THEMES)) {
    const file = `built-in:${id}`;
    checked.push(file);
    issues.push(...checkManifest(theme.manifest, validate, file));
  }
  return { checked, issues };
}

/** Files a site gets that changed since `before`, in a theme that kept its version. */
export async function versionIssues(
  before: string,
  after: string
): Promise<ThemeIssue[]> {
  const issues: ThemeIssue[] = [];
  const folders = await readdir(after, { withFileTypes: true });
  for (const { name: theme } of folders.filter((item) => item.isDirectory())) {
    const [old, now] = await Promise.all(
      [before, after].map(async (registry) => {
        const dir = join(registry, theme);
        const names = await readdir(dir).catch(() => []);
        const files = names.filter(isThemeFile).sort();
        const texts = await Promise.all(
          files.map((name) => readFile(join(dir, name), "utf8"))
        );
        const manifest = texts[files.indexOf(THEME_MANIFEST_FILE)] ?? "";
        return {
          content: JSON.stringify([files, texts]),
          version: /"version":\s*"(\d+\.\d+\.\d+)"/.exec(manifest)?.[1],
        };
      })
    );
    if (
      old?.version &&
      now?.version &&
      old.content !== now.content &&
      Bun.semver.order(now.version, old.version) !== 1
    ) {
      issues.push({
        file: `registry/${theme}/${THEME_MANIFEST_FILE}`,
        rule: "version",
        message: `The theme changed but its version didn't go up from ${old.version}. Sites use it to tell that there's an update.`,
      });
    }
  }
  return issues;
}

export function formatIssue(issue: ThemeIssue): string {
  const at = issue.line ? `:${issue.line}:${issue.column ?? 1}` : "";
  return `${issue.file}${at}  ${issue.rule}  ${issue.message}`;
}
