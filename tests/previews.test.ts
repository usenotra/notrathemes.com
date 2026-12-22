import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import { previewDrift, previewFiles } from "@notra-themes/core/utils/previews";
import { buildRegistry } from "@notra-themes/core/utils/registry";

import { REPO_PATHS } from "../scripts/paths";

describe("previews", () => {
  test("a registry preview carries the theme folder and selects it", async () => {
    const { gallery } = await buildRegistry(REPO_PATHS.registry);
    const plain = gallery.find((theme) => theme.id === "plain");
    const files = await previewFiles(
      REPO_PATHS.demoContent,
      plain?.themeValue ?? "",
      plain?.files
    );
    const config = JSON.parse(String(files.get("blog.json")));
    expect(config.theme).toBe("./themes/plain");
    expect(config.sections).toEqual({ blog: "/blog", changelog: "/changelog" });
    expect(Object.keys(config).slice(0, 2)).toEqual(["$schema", "theme"]);
    expect(files.has("themes/plain/theme.json")).toBe(true);
    expect(files.has("themes/plain/theme.css")).toBe(true);
  });

  test("every theme has a preview that matches content/demo and registry/", async () => {
    const { gallery } = await buildRegistry(REPO_PATHS.registry);
    for (const theme of gallery) {
      const files = await previewFiles(
        REPO_PATHS.demoContent,
        theme.themeValue,
        theme.files
      );
      expect(
        await previewDrift(join(REPO_PATHS.previews, theme.id), files)
      ).toEqual([]);
    }
  });
});
