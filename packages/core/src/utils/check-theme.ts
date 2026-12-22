import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

import { BUILTIN_THEMES } from "../constants/builtin-themes";
import { THEME_MANIFEST_FILE } from "../constants/theme";
import type { ThemeIssue } from "../types/check";
import { checkThemeCss } from "./css-contract";
import {
  isThemeFile,
  readRegistryIndex,
  REGISTRY_INDEX_FILE,
  reservedNameProblem,
} from "./registry";
import { checkManifest, compileThemeSchema } from "./theme-schema";

type Validator = ReturnType<typeof compileThemeSchema>;

/** Checks one theme folder: theme.json against the schema, every *.css against the contract. */
export async function checkThemeFolder(
  dir: string,
  validate: Validator,
  root: string
): Promise<ThemeIssue[]> {
  const folder = dir.split("/").filter(Boolean).at(-1) ?? "";
  const names = await readdir(dir);
  const issues: ThemeIssue[] = [];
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
      issues.push(...checkManifest(manifest, validate, manifestFile));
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
  for (const name of names.filter((entry) => entry.endsWith(".css")).sort()) {
    const path = join(dir, name);
    issues.push(
      ...checkThemeCss(await readFile(path, "utf8"), relative(root, path))
    );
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
  for (const name of folders) {
    const dir = join(options.registryDir, name);
    checked.push(relative(options.root, dir));
    issues.push(...(await checkThemeFolder(dir, validate, options.root)));
  }
  const indexFile = relative(
    options.root,
    join(options.registryDir, REGISTRY_INDEX_FILE)
  );
  const listed = (await readRegistryIndex(options.registryDir)).items.map(
    (item) => item.name
  );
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

export function formatIssue(issue: ThemeIssue): string {
  const at = issue.line ? `:${issue.line}:${issue.column ?? 1}` : "";
  return `${issue.file}${at}  ${issue.rule}  ${issue.message}`;
}
