import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { checkThemes } from "@notra-themes/core/utils/check-theme";
import { checkThemeCss } from "@notra-themes/core/utils/css-contract";
import {
  checkManifest,
  compileThemeSchema,
} from "@notra-themes/core/utils/theme-schema";

import { REPO_PATHS } from "../scripts/paths";

const schema = JSON.parse(await readFile(REPO_PATHS.schema, "utf8")) as object;
const validate = compileThemeSchema(schema);

function rules(css: string) {
  return checkThemeCss(css, "theme.css").map((issue) => issue.rule);
}

const VALID = {
  $schema: "https://usenotra.com/schemas/theme.json",
  name: "acme",
  version: "1.0.0",
  tokens: {
    light: { background: "#fff", "muted-foreground": "oklch(0.55 0 0)" },
    fonts: { heading: '"Acme Sans", sans-serif' },
    headingWeight: 600,
  },
};

describe("theme.json schema", () => {
  test("accepts a valid theme", () => {
    expect(checkManifest(VALID, validate, "theme.json")).toEqual([]);
  });

  test("accepts a theme with only a name", () => {
    expect(checkManifest({ name: "acme" }, validate, "theme.json")).toEqual([]);
  });

  test("rejects unknown token keys, bad colors and blog.json settings", () => {
    const issues = checkManifest(
      {
        ...VALID,
        tokens: { light: { primary: "#fff", background: "red; }" } },
        defaults: { blog: {} },
      },
      validate,
      "theme.json"
    );
    const messages = issues.map((issue) => issue.message).join("\n");
    expect(messages).toContain("(primary)");
    expect(messages).toContain("/tokens/light/background");
    expect(messages).toContain("(defaults)");
  });

  test("rejects a bad name and version", () => {
    const issues = checkManifest(
      { ...VALID, name: "Acme", version: "1" },
      validate,
      "theme.json"
    );
    const paths = issues.map((issue) => issue.message.split(" ")[0]);
    expect(paths).toContain("/name");
    expect(paths).toContain("/version");
  });
});

describe("CSS contract", () => {
  test("accepts tokens, documented hooks and prose element selectors", () => {
    const css = `
      @font-face { font-family: "Acme"; src: url("/fonts/acme.woff2"); }
      :root { --brand: #0d9373; }
      #navbar { border-bottom: 1px solid var(--border); }
      #topbar-cta-button > a { color: var(--accent); }
      html.dark .post-card-box { box-shadow: 0 0 0 1px var(--border); }
      .mdx-content h2 + p { color: var(--muted-foreground); }
      .mdx-content :is(ul, ol) li { color: var(--foreground); }
      .callout { background: var(--muted, #f4f4f5); border-color: transparent; }
      [data-post-meta] time { color: var(--muted-foreground); }
      [data-post-card] :is([data-post-meta], [data-post-byline]) > :not(time) { display: none; }
      ul[data-category-list] { display: flex; }
      :where(html[data-notra-theme="acme"]) {
        & #navbar { border: 0; }
        & [data-site-areas] a { color: var(--foreground); }
      }
      @keyframes pulse { from { color: red; } }
    `;
    expect(checkThemeCss(css, "theme.css")).toEqual([]);
  });

  test("flags !important", () => {
    expect(rules(".callout { color: var(--accent) !important; }")).toEqual([
      "css/no-important",
    ]);
  });

  test("flags IDs that aren't documented hooks", () => {
    expect(rules("#sidebar { color: var(--foreground); }")).toEqual([
      "css/selector-hook",
    ]);
  });

  test("flags element reach-ins that aren't below a hook", () => {
    expect(rules("section > article { padding: 0; }")).toEqual([
      "css/selector-hook",
      "css/selector-hook",
    ]);
    expect(rules(".internal-class span { padding: 0; }")).toEqual([
      "css/selector-hook",
    ]);
    expect(rules("nav a { text-decoration: none; }")).toEqual([
      "css/selector-hook",
      "css/selector-hook",
    ]);
    expect(rules(".internal :not(div) { margin: 0; }")).toEqual([
      "css/selector-hook",
    ]);
  });

  test("flags color literals outside custom properties", () => {
    expect(rules(".callout { color: #333; }")).toEqual(["css/color-token"]);
    expect(rules(".callout { background: rgb(0 0 0 / 0.1); }")).toEqual([
      "css/color-token",
    ]);
    expect(rules(".callout { border: 1px solid tomato; }")).toEqual([
      "css/color-token",
    ]);
  });

  test("flags remote URLs", () => {
    expect(
      rules('@import url("https://fonts.googleapis.com/css2?family=Inter");')
    ).toEqual(["css/no-remote-url"]);
    expect(
      rules('@font-face { src: url("https://cdn.example.com/a.woff2"); }')
    ).toEqual(["css/no-remote-url"]);
    expect(rules('@import "https://cdn.example.com/theme.css";')).toEqual([
      "css/no-remote-url",
    ]);
    expect(rules("@import '//cdn.example.com/theme.css';")).toEqual([
      "css/no-remote-url",
    ]);
  });

  test("reports a parse error instead of throwing", () => {
    expect(rules(".callout { color: var(--accent);")).toEqual(["css/parse"]);
  });
});

describe("checkThemes", () => {
  let root: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "notra-themes-check-"));
    await mkdir(join(root, "registry", "acme"), { recursive: true });
    await writeFile(join(root, "registry", "acme", "README.md"), "# Acme\n");
    await writeFile(
      join(root, "registry", "registry.json"),
      JSON.stringify({
        name: "test",
        homepage: "https://example.com",
        items: [{ name: "acme" }],
      })
    );
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  test("the repository's own themes pass", async () => {
    const result = await checkThemes({
      root: REPO_PATHS.root,
      registryDir: REPO_PATHS.registry,
      schemaPath: REPO_PATHS.schema,
    });
    expect(result.issues).toEqual([]);
    expect(result.checked).toContain("registry/starter");
    expect(result.checked).toContain("registry/plain");
    expect(result.checked).toContain("built-in:notra");
  });

  test("reports a name that doesn't match the folder and bad CSS", async () => {
    await writeFile(
      join(root, "registry", "acme", "theme.json"),
      JSON.stringify({ ...VALID, name: "other" })
    );
    await writeFile(
      join(root, "registry", "acme", "theme.css"),
      "body { color: black !important; }"
    );
    const { issues } = await checkThemes({
      root,
      registryDir: join(root, "registry"),
      schemaPath: REPO_PATHS.schema,
    });
    expect(issues.map((issue) => `${issue.file} ${issue.rule}`)).toEqual([
      "registry/acme/theme.json name",
      "registry/acme/theme.css css/no-important",
      "registry/acme/theme.css css/color-token",
    ]);
  });

  test("reports reserved names, stray files and folders registry.json doesn't list", async () => {
    await mkdir(join(root, "registry", "notra"));
    await writeFile(join(root, "registry", "notra", "theme.json"), "{}");
    await writeFile(
      join(root, "registry", "acme", "theme.json"),
      JSON.stringify(VALID)
    );
    await writeFile(join(root, "registry", "acme", "font.woff2"), "");
    const { issues } = await checkThemes({
      root,
      registryDir: join(root, "registry"),
      schemaPath: REPO_PATHS.schema,
    });
    const found = issues.map((issue) => `${issue.file} ${issue.rule}`);
    expect(found).toContain("registry/acme/font.woff2 files");
    expect(found).toContain("registry/notra name");
    expect(found).toContain("registry/notra readme");
    expect(found).toContain("registry/registry.json registry");
  });

  test("reports a missing theme.json", async () => {
    const { issues } = await checkThemes({
      root,
      registryDir: join(root, "registry"),
      schemaPath: REPO_PATHS.schema,
    });
    expect(issues).toEqual([
      {
        file: "registry/acme",
        rule: "manifest",
        message: "Missing theme.json.",
      },
    ]);
  });
});
