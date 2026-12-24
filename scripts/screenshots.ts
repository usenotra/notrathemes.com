/**
 * Screenshots every theme's preview site for the gallery, into
 * apps/gallery/public/shots/<id>/<page>-<mode>.jpg.
 *
 *   bun run shots                 every theme
 *   bun run shots plain essay     only these
 *   bun run shots --check         fail if a screenshot is missing
 *
 * It runs `npx notra@latest dev` on previews/<id>. To use another renderer,
 * like a checkout of usenotra/notra, set NOTRA_DEV to the command that starts
 * it, for example:
 *   NOTRA_DEV="bun ../notra/apps/sites-builder/compiler/cli.ts dev" bun run shots
 *
 * `notra dev` shows some changelog widths differently than a published site.
 * Maintainers retake the screenshots from the built demos before a deploy:
 *   DEMOS_URL=https://notra-themes-demos.vercel.app/demo bun run shots
 */
import { spawn } from "node:child_process";
import { lstat, mkdir, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import {
  SHOT_MODES,
  SHOT_PAGES,
  SHOT_PATHS,
} from "@notra-themes/core/constants/theme";
import { buildRegistry } from "@notra-themes/core/utils/registry";
import { shotProblem } from "@notra-themes/core/utils/shots";

import { REPO_PATHS } from "./paths";

const VIEWPORT = { width: 1280, height: 1120 };
const START_TIMEOUT_MS = 120_000;

const args = process.argv.slice(2);
const check = args.includes("--check");
const only = args.filter((arg) => !arg.startsWith("--"));
const { gallery } = await buildRegistry(REPO_PATHS.registry);
const themes = gallery.filter(
  (theme) => only.length === 0 || only.includes(theme.id)
);

function shotPath(id: string, page: string, mode: string) {
  return join(REPO_PATHS.shots, id, `${page}-${mode}.jpg`);
}

if (check) {
  const problems: string[] = [];
  const expected = new Set<string>();
  for (const theme of themes) {
    for (const page of SHOT_PAGES) {
      for (const mode of SHOT_MODES) {
        const path = shotPath(theme.id, page, mode);
        expected.add(path);
        const name = path.slice(REPO_PATHS.root.length);
        const stats = await lstat(path).catch(() => undefined);
        if (!stats?.isFile()) {
          problems.push(`${name} is missing.`);
          continue;
        }
        const problem = shotProblem(await readFile(path));
        if (problem) {
          problems.push(`${name} ${problem}.`);
        }
      }
    }
  }
  if (only.length === 0) {
    for (const entry of await readdir(REPO_PATHS.shots, {
      recursive: true,
      withFileTypes: true,
    })) {
      const path = join(entry.parentPath, entry.name);
      if (!(entry.isDirectory() || expected.has(path))) {
        problems.push(
          `${path.slice(REPO_PATHS.root.length)} doesn't belong here.`
        );
      }
    }
  }
  for (const problem of problems) {
    console.error(problem);
  }
  if (problems.length > 0) {
    console.error("Run bun run shots <theme> and commit the screenshots.");
    process.exit(1);
  }
  console.log("Every theme has its screenshots.");
  process.exit(0);
}

async function waitFor(url: string) {
  const until = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < until) {
    const ok = await fetch(url)
      .then((response) => response.ok)
      .catch(() => false);
    if (ok) {
      return;
    }
    await Bun.sleep(500);
  }
  throw new Error(`${url} didn't answer within ${START_TIMEOUT_MS / 1000}s`);
}

const { chromium } = await import("playwright");
const browser = await chromium.launch();
/** Built sites at <url>/<id>, instead of starting a preview for each. */
const demosUrl = process.env.DEMOS_URL;
const devCommand = process.env.NOTRA_DEV ?? "npx --yes notra@latest dev";
let port = 4600;

try {
  for (const theme of themes) {
    port++;
    const source = join(REPO_PATHS.previews, theme.id);
    const server = demosUrl
      ? undefined
      : spawn(`${devCommand} --source "${source}" --port ${port}`, {
          shell: true,
          stdio: "ignore",
          detached: true,
        });
    try {
      const origin = demosUrl
        ? `${demosUrl}/${theme.id}`
        : `http://localhost:${port}`;
      await waitFor(`${origin}/blog`);
      await mkdir(join(REPO_PATHS.shots, theme.id), { recursive: true });
      for (const mode of SHOT_MODES) {
        const context = await browser.newContext({
          viewport: VIEWPORT,
          deviceScaleFactor: 2,
          colorScheme: mode,
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        for (const shot of SHOT_PAGES) {
          const response = await page.goto(`${origin}${SHOT_PATHS[shot]}`, {
            waitUntil: "load",
          });
          // A renamed demo post would otherwise leave a 404 page in the gallery.
          if (!response?.ok()) {
            throw new Error(
              `${theme.id}: ${SHOT_PATHS[shot]} returned ${response?.status()}`
            );
          }
          await page.evaluate(() => document.fonts.ready);
          if (shot === "blocks") {
            // Skip the title: the blocks start right below the navbar.
            await page.evaluate(() => {
              const blocks = document.querySelector(".mdx-content");
              const navbar = document.querySelector("#navbar");
              if (!(blocks && navbar)) {
                throw new Error(
                  "The blocks post has no .mdx-content or #navbar."
                );
              }
              const top = blocks.getBoundingClientRect().top + window.scrollY;
              window.scrollTo(0, top - navbar.clientHeight - 40);
            });
          }
          await page.screenshot({
            path: shotPath(theme.id, shot, mode),
            type: "jpeg",
            quality: 80,
          });
        }
        await context.close();
      }
      console.log(
        `shots/${theme.id}: ${SHOT_PAGES.length * SHOT_MODES.length} screenshots`
      );
    } finally {
      if (server?.pid) {
        process.kill(-server.pid);
      }
    }
  }
} finally {
  await browser.close();
}
