import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { STARTER_INTRO } from "@notra-themes/core/constants/theme";
import {
  checkThemes,
  versionIssues,
} from "@notra-themes/core/utils/check-theme";
import { checkThemeCss } from "@notra-themes/core/utils/css-contract";
import { listingProblems } from "@notra-themes/core/utils/listing";
import { shotProblem } from "@notra-themes/core/utils/shots";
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

  test("a negated scope doesn't scope a rule to the theme", () => {
    for (const scope of [
      ':where(html:not([data-notra-theme="acme"]))',
      ':where(html[data-notra-theme^="acme"])',
    ]) {
      const issues = checkThemeCss(
        `${scope} .callout { color: var(--accent); }`,
        "theme.css",
        "acme"
      );
      expect(issues.map((issue) => issue.rule)).toEqual(["css/scope"]);
    }
  });

  test("flags every way to take the footer out of sight", () => {
    for (const style of [
      "transform: scale(0)",
      "clip-path: inset(50%)",
      "font-size: 0",
      "height: 0px",
      "color: transparent",
    ]) {
      expect(rules(`#footer a { ${style}; }`)).toEqual(["css/keep-visible"]);
      expect(rules(`.callout { ${style}; }`)).toEqual([]);
    }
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

  test.each([
    [
      "a remote URL",
      ".callout { background-image: url(https://evil.example/x); }",
    ],
    ["a local URL", '.callout { background-image: url("/x.png"); }'],
    [
      "a data URL",
      '.callout { background-image: url("data:image/svg+xml,x"); }',
    ],
    [
      "a comment in url()",
      '.callout { background-image: url(/**/"//evil.example"); }',
    ],
    [
      "image-set()",
      '.callout { background-image: image-set("//evil.example" 1x); }',
    ],
    [
      "-webkit-image-set()",
      '.callout { background: -webkit-image-set("//evil.example" 1x); }',
    ],
    ["a custom property", ":root { --x: url(//evil.example); }"],
  ])("flags a file loaded with %s", (_name, css) => {
    expect(rules(css)).toContain("css/no-files");
  });

  test("flags escapes, which could spell url( unseen", () => {
    expect(
      rules(String.raw`.callout { background: \75 rl(//evil.example); }`)
    ).toEqual(["css/no-escapes"]);
  });

  test.each([
    '@import "https://evil.example/theme.css";',
    '@import "./other.css";',
    "@namespace url(https://evil.example);",
    '@font-face { font-family: A; src: src("https://evil.example"); }',
    '@plugin "./code.js";',
    '@config "./code.js";',
    '@source "../..";',
  ])("flags %s", (css) => {
    expect(rules(css)).toContain("css/at-rule");
  });

  test("allows @media, @supports, @container and @layer", () => {
    expect(
      rules(
        "@media (width > 40rem) { @supports (display: grid) { .callout { margin: 0; } } } @layer a;"
      )
    ).toEqual([]);
  });

  test("flags words added to the page, but not punctuation and counters", () => {
    expect(rules('.callout::after { content: "Buy now"; }')).toEqual([
      "css/no-text",
    ]);
    expect(rules(".callout::after { content: attr(data-x); }")).toEqual([
      "css/no-text",
    ]);
    expect(rules(".callout::after { content: var(--x); }")).toEqual([
      "css/no-text",
    ]);
    expect(rules('.callout { list-style-type: "Ad "; }')).toEqual([
      "css/no-text",
    ]);
    expect(rules('.step::before { content: "[" counter(step) "]"; }')).toEqual(
      []
    );
  });

  test("flags overlays, link targets and hiding the page or the footer", () => {
    expect(rules(".callout { position: fixed; }")).toEqual(["css/no-overlay"]);
    expect(rules('.callout a[href^="mailto:"] { color: inherit; }')).toEqual([
      "css/selector-hook",
    ]);
    for (const css of [
      "#notra-attribution { display: none; }",
      "#footer a { visibility: hidden; }",
      "#footer { opacity: 0; }",
      "body { display: none; }",
      "#content { display: none; }",
    ]) {
      expect(rules(css)).toEqual(["css/keep-visible"]);
    }
    expect(rules("#footer::before { display: none; }")).toEqual([]);
    expect(rules("#content .callout { display: none; }")).toEqual([]);
  });

  test("flags hiding behind nesting, at-rules and values it can't read", () => {
    const scope = ':where(html[data-notra-theme="acme"])';
    for (const css of [
      `${scope} { display: none; }`,
      `${scope} { &.dark { display: none; } }`,
      "#footer { @media (width > 0) { display: none; } }",
      "#footer { & a { display: none; } }",
      "#footer { & > * { visibility: hidden; } }",
      "#content { & :is(body, .callout) { display: none; } }",
      "#footer { display: var(--x); }",
      "#footer { opacity: calc(0); }",
      "#footer { opacity: 10%; }",
    ]) {
      expect(rules(css)).toContain("css/keep-visible");
    }
    expect(rules(".callout { @media (width > 0) { display: none; } }")).toEqual(
      []
    );
    expect(rules("#footer { &::before { display: none; } }")).toEqual([]);
  });

  test("the theme's own scope isn't a hook for elements", () => {
    const scope = ':where(html[data-notra-theme="acme"])';
    for (const css of [
      `${scope} { & div { margin: 0; } }`,
      `${scope} { & * { margin: 0; } }`,
      'html[data-notra-theme="acme"] div { margin: 0; }',
    ]) {
      expect(rules(css)).toEqual(["css/selector-hook"]);
    }
    expect(
      rules(`${scope} {
        & .callout { & p { margin: 0; } }
        & :is(#pagination, #related-posts) a { margin: 0; }
        & :is(p, .post-card-meta)[data-post-meta] > * { margin: 0; }
      }`)
    ).toEqual([]);
  });

  test("flags words hidden in counter styles and other text properties", () => {
    for (const css of [
      '@counter-style ad { system: cyclic; symbols: "Buy"; }',
      "@counter-style ad { system: cyclic; symbols: buy now; }",
      '@counter-style ad { suffix: " now"; }',
      '.callout { text-overflow: " Buy now"; }',
      '.callout { hyphenate-character: "ad"; }',
    ]) {
      expect(rules(css)).toEqual(["css/no-text"]);
    }
    expect(
      rules('@counter-style dot { system: cyclic; symbols: "·"; }')
    ).toEqual([]);
    expect(rules(".callout { text-overflow: ellipsis; }")).toEqual([]);
  });

  test("flags a string that runs over lines, which browsers read differently", () => {
    expect(
      rules('.callout { --a: "\n} #footer { display: none } .b { --b: "; }')
    ).toEqual(["css/parse"]);
    expect(rules("/* the site's own */ .callout { margin: 0; }")).toEqual([]);
  });

  test("a theme's rules only apply to that theme", () => {
    const scoped = (css: string) =>
      checkThemeCss(css, "theme.css", "acme").map((issue) => issue.rule);
    expect(scoped(".callout { margin: 0; }")).toEqual(["css/scope"]);
    expect(
      scoped(':where(html[data-notra-theme="other"]) .callout { margin: 0; }')
    ).toEqual(["css/scope"]);
    expect(
      scoped(
        ':where(html[data-notra-theme="acme"]) { & .callout { margin: 0; } }'
      )
    ).toEqual([]);
  });

  test("reports a parse error instead of throwing", () => {
    expect(rules(".callout { color: var(--accent);")).toEqual(["css/parse"]);
    expect(rules('.callout[data-x!="a"] { margin: 0; }')).toEqual([
      "css/parse",
    ]);
  });
});

const LISTING = {
  name: "acme",
  title: "Acme",
  audience: "For testing.",
  kinds: ["blog"],
  author: "octocat",
};

describe("registry.json", () => {
  test("accepts a complete listing", () => {
    expect(listingProblems(LISTING)).toEqual([]);
  });

  test.each([
    ["name", "../x"],
    ["title", "x".repeat(41)],
    ["audience", "For who it's for."],
    ["title", "Acme\u202E"],
    ["audience", ""],
    ["kinds", ["shop"]],
    ["author", "https://evil.example"],
    ["tag", "Best"],
  ])("rejects a bad %s", (key, value) => {
    expect(listingProblems({ ...LISTING, [key]: value })).toHaveLength(1);
  });
});

describe("screenshots", () => {
  test("only takes JPEGs of the size bun run shots makes", async () => {
    const shot = await readFile(`${REPO_PATHS.shots}/plain/blog-light.jpg`);
    expect(shotProblem(shot)).toBeUndefined();
    expect(shotProblem(new TextEncoder().encode("<svg onload=x>"))).toBe(
      "isn't a JPEG"
    );
    const resized = new Uint8Array([
      0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, 0, 10, 0, 10, 1, 1, 17, 0,
    ]);
    expect(shotProblem(resized)).toContain("10×10");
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
        items: [LISTING],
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
      "registry/acme/theme.css css/scope",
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

  test("reports a registry.json that isn't valid JSON", async () => {
    await writeFile(join(root, "registry", "registry.json"), '{ "items": [');
    const { issues } = await checkThemes({
      root,
      registryDir: join(root, "registry"),
      schemaPath: REPO_PATHS.schema,
    });
    expect(issues.map((issue) => `${issue.file} ${issue.rule}`)).toContain(
      "registry/registry.json json"
    );
  });

  test("asks for a new version when a theme's files change", async () => {
    const before = join(root, "registry");
    const after = join(root, "changed");
    const save = async (registry: string, css: string, version: string) => {
      await mkdir(join(registry, "acme"), { recursive: true });
      await writeFile(join(registry, "acme", "theme.css"), css);
      await writeFile(
        join(registry, "acme", "theme.json"),
        JSON.stringify({ ...VALID, version })
      );
    };
    await save(before, "", "1.2.0");
    await save(after, "", "1.2.0");
    expect(await versionIssues(before, after)).toEqual([]);
    await save(after, ".callout {}", "1.2.0");
    expect(await versionIssues(before, after)).toHaveLength(1);
    await save(after, ".callout {}", "1.10.0");
    expect(await versionIssues(before, after)).toEqual([]);
  });

  test("counts theme.json towards the size limit", async () => {
    await writeFile(
      join(root, "registry", "acme", "theme.json"),
      JSON.stringify(VALID) + " ".repeat(300 * 1024)
    );
    const { issues } = await checkThemes({
      root,
      registryDir: join(root, "registry"),
      schemaPath: REPO_PATHS.schema,
    });
    expect(issues.map((issue) => issue.rule)).toContain("size");
  });

  test("doesn't follow links out of the theme folder", async () => {
    await writeFile(join(root, "secret"), "token");
    await symlink(
      join(root, "secret"),
      join(root, "registry", "acme", "theme.css")
    );
    const { issues } = await checkThemes({
      root,
      registryDir: join(root, "registry"),
      schemaPath: REPO_PATHS.schema,
    });
    expect(issues.map((issue) => `${issue.file} ${issue.rule}`)).toEqual([
      "registry/acme/theme.css files",
    ]);
  });

  test("reports text the author still has to write", async () => {
    await writeFile(
      join(root, "registry", "acme", "README.md"),
      "# Acme\n\nSay what it looks like in two or three sentences.\n"
    );
    await writeFile(
      join(root, "registry", "acme", "theme.json"),
      JSON.stringify(VALID)
    );
    const { issues } = await checkThemes({
      root,
      registryDir: join(root, "registry"),
      schemaPath: REPO_PATHS.schema,
    });
    expect(issues.map((issue) => `${issue.file} ${issue.rule}`)).toEqual([
      "registry/acme/README.md placeholder",
    ]);
  });

  test("bun run new finds the starter's first line to replace", async () => {
    const css = await readFile(
      join(REPO_PATHS.registry, "starter", "theme.css"),
      "utf8"
    );
    expect(css).toContain(STARTER_INTRO);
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
