import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";

/** Folders of content/demo copied into every preview as they are. */
export const SHARED_DEMO_DIRS = ["blog", "changelog", "public"] as const;
export const DEMO_BASE_CONFIG = "blog.base.json";

async function walk(dir: string): Promise<string[]> {
  const exists = await stat(dir).catch(() => undefined);
  if (!exists?.isDirectory()) {
    return [];
  }
  const files: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(path)));
    } else if (entry.name !== ".DS_Store") {
      files.push(path);
    }
  }
  return files;
}

export function previewConfig(
  base: Record<string, unknown>,
  themeValue: string
) {
  const { $schema, ...rest } = base;
  return `${JSON.stringify({ $schema, theme: themeValue, ...rest }, null, 2)}\n`;
}

/**
 * Every file a preview folder should hold, keyed by its path relative to the
 * preview: the shared demo content, the theme's files for a registry theme,
 * and a blog.json that selects the theme.
 */
export async function previewFiles(
  demoDir: string,
  themeValue: string,
  themeFiles: { target: string; content: string }[] = []
): Promise<Map<string, Buffer | string>> {
  const files = new Map<string, Buffer | string>();
  for (const dir of SHARED_DEMO_DIRS) {
    for (const path of await walk(join(demoDir, dir))) {
      files.set(relative(demoDir, path), await readFile(path));
    }
  }
  const base = JSON.parse(
    await readFile(join(demoDir, DEMO_BASE_CONFIG), "utf8")
  ) as Record<string, unknown>;
  for (const file of themeFiles) {
    files.set(file.target, file.content);
  }
  files.set("blog.json", previewConfig(base, themeValue));
  return files;
}

/** Paths in a preview folder that are missing, changed or no longer in the demo. */
export async function previewDrift(
  previewDir: string,
  expected: Map<string, Buffer | string>
): Promise<string[]> {
  const drift: string[] = [];
  for (const [path, content] of expected) {
    const actual = await readFile(join(previewDir, path)).catch(
      () => undefined
    );
    const wanted = typeof content === "string" ? Buffer.from(content) : content;
    if (!actual?.equals(wanted)) {
      drift.push(path);
    }
  }
  for (const path of await walk(previewDir)) {
    const rel = relative(previewDir, path);
    if (!expected.has(rel)) {
      drift.push(rel);
    }
  }
  return drift.sort();
}
