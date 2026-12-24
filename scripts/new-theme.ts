/**
 * Starts a theme from the starter, or from any other theme: copies the folder,
 * puts the new name everywhere it has to match, and lists it in registry.json.
 *
 *   bun run new acme your-github-handle
 *   bun run new acme your-github-handle --from signal
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

import {
  GITHUB_HANDLE,
  STARTER_INTRO,
  THEME_NAME,
} from "@notra-themes/core/constants/theme";
import type { ThemeManifest } from "@notra-themes/core/types/theme";
import {
  readRegistryIndex,
  REGISTRY_INDEX_FILE,
  reservedNameProblem,
} from "@notra-themes/core/utils/registry";

import { REPO_PATHS } from "./paths";

const FIRST_COMMENT = /\/\*[\s\S]*?\*\//;

function stop(message: string): never {
  console.error(message);
  process.exit(1);
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { from: { type: "string", default: "starter" } },
});
const [name = "", author = ""] = positionals;
const { from } = values;
if (!(THEME_NAME.test(name) && GITHUB_HANDLE.test(author))) {
  stop(
    "Usage: bun run new <name> <github-handle> [--from <theme>]\nThe name is lowercase letters, digits and dashes."
  );
}
const reserved = reservedNameProblem(name);
if (reserved) {
  stop(reserved);
}
const folder = join(REPO_PATHS.registry, name);
if (await stat(folder).catch(() => undefined)) {
  stop(`registry/${name}/ already exists. Pick another name.`);
}

const base = join(REPO_PATHS.registry, from);
if (!(THEME_NAME.test(from) && (await stat(base).catch(() => undefined)))) {
  stop(`There is no theme called "${from}" to start from.`);
}

const title = name
  .split("-")
  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  .join(" ");
const css = await readFile(join(base, "theme.css"), "utf8");
const manifest = JSON.parse(
  await readFile(join(base, "theme.json"), "utf8")
) as ThemeManifest;

await mkdir(folder);
await writeFile(
  join(folder, "theme.css"),
  css
    .replaceAll(`data-notra-theme="${from}"`, `data-notra-theme="${name}"`)
    .replaceAll(`--${from}-`, `--${name}-`)
    .replace(
      from === "starter" ? STARTER_INTRO : FIRST_COMMENT,
      from === "starter"
        ? `${title}: say what it looks like.`
        : `/*\n * ${title}: say what it looks like.\n */`
    )
);
await writeFile(
  join(folder, "theme.json"),
  `${JSON.stringify({ ...manifest, name, version: "1.0.0", description: "Say what it looks like in one or two short sentences." }, null, 2)}\n`
);
await writeFile(
  join(folder, "README.md"),
  `# ${title}

Say what it looks like in two or three sentences.

For who it's for.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/${name}](https://notrathemes.com/themes/${name}) and choose **Install in Notra**. In your site's repository, run \`npx notra themes add ${name}\`.
`
);

const index = await readRegistryIndex(REPO_PATHS.registry);
const listing = {
  name,
  title,
  audience: "For who it's for.",
  kinds: ["blog" as const, "changelog" as const],
  author,
};
const at = index.items.findIndex((item) => item.name === "starter");
index.items.splice(at === -1 ? index.items.length : at, 0, listing);
await writeFile(
  join(REPO_PATHS.registry, REGISTRY_INDEX_FILE),
  `${JSON.stringify(index, null, 2)}\n`
);

console.log(`Made registry/${name}/ and listed it in registry.json.

Next:
  1. Edit registry/${name}/theme.json, theme.css and README.md, and the
     audience in registry/registry.json.
  2. bun run preview ${name}   (it updates while you edit)
  3. bun run finish ${name}`);
