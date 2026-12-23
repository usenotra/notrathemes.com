import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { BUILTIN_THEMES } from "@notra-themes/core/constants/builtin-themes";
import { buildRegistry } from "@notra-themes/core/utils/registry";
import {
  staleRegistryFiles,
  writeRegistry,
} from "@notra-themes/core/utils/registry-output";

import { REPO_PATHS } from "../scripts/paths";

describe("buildRegistry", () => {
  test("inlines every theme file with its target in the site", async () => {
    const { items } = await buildRegistry(REPO_PATHS.registry);
    const starter = items.find((item) => item.name === "starter");
    expect(starter?.type).toBe("notra:theme");
    expect(starter?.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(starter?.files.map((file) => [file.path, file.target])).toEqual([
      ["theme.json", "themes/starter/theme.json"],
      ["theme.css", "themes/starter/theme.css"],
    ]);
    const css = await readFile(
      join(REPO_PATHS.registry, "starter", "theme.css"),
      "utf8"
    );
    expect(
      starter?.files.find((file) => file.path === "theme.css")?.content
    ).toBe(css);
  });

  test("lists registry themes, then built-ins, for the gallery", async () => {
    const { gallery, index } = await buildRegistry(REPO_PATHS.registry);
    const builtinIds = Object.keys(BUILTIN_THEMES);
    expect(gallery.map((theme) => theme.id)).toEqual([
      ...index.items.map((item) => item.name),
      ...builtinIds,
    ]);
    const plain = gallery.find((theme) => theme.id === "plain");
    expect(plain?.source).toBe("registry");
    expect(plain?.themeValue).toBe("./themes/plain");
    expect(plain?.install).toBe("npx notra themes add plain");
    expect(gallery.find((theme) => theme.id === "notra")?.themeValue).toBe(
      "notra"
    );
    expect(index.items).toContainEqual(
      expect.objectContaining({
        name: "plain",
        url: "https://notrathemes.com/r/plain.json",
      })
    );
  });

  test("refuses a registry theme named after a built-in or the catalog", async () => {
    const root = await mkdtemp(join(tmpdir(), "notra-themes-reserved-"));
    try {
      for (const name of ["index", "notra"]) {
        await writeFile(
          join(root, "registry.json"),
          JSON.stringify({
            name: "t",
            homepage: "https://x.test",
            items: [{ name }],
          })
        );
        await expect(buildRegistry(root)).rejects.toThrow("Pick another name");
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});

describe("writeRegistry", () => {
  let root: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "notra-themes-registry-"));
    await cp(REPO_PATHS.registry, join(root, "registry"), { recursive: true });
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  function paths() {
    return {
      registryDir: join(root, "registry"),
      outDir: join(root, "out", "r"),
      dataFile: join(root, "out", "themes.gen.ts"),
    };
  }

  test("writes index.json, one file per theme and the gallery data", async () => {
    const written = await writeRegistry(paths());
    const index = JSON.parse(
      await readFile(join(root, "out", "r", "index.json"), "utf8")
    );
    const names = index.items.map((item: { name: string }) => item.name);
    expect(names).toContain("starter");
    expect(written.map((path) => path.slice(root.length))).toEqual([
      "/out/r/index.json",
      ...names.map((name: string) => `/out/r/${name}.json`),
      "/out/themes.gen.ts",
    ]);
    const data = await readFile(join(root, "out", "themes.gen.ts"), "utf8");
    expect(data).toContain("export const THEMES: GalleryTheme[]");
  });

  test("--check spots gallery data that is out of date", async () => {
    await writeRegistry(paths());
    expect(await staleRegistryFiles(paths())).toEqual([]);
    const manifestPath = join(root, "registry", "starter", "theme.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    await writeFile(
      manifestPath,
      JSON.stringify({ ...manifest, version: "1.1.0" })
    );
    expect(await staleRegistryFiles(paths())).toEqual([paths().dataFile]);
  });

  test("the committed gallery data matches registry/", async () => {
    expect(
      await staleRegistryFiles({
        registryDir: REPO_PATHS.registry,
        outDir: REPO_PATHS.registryOut,
        dataFile: REPO_PATHS.galleryData,
      })
    ).toEqual([]);
  });
});
