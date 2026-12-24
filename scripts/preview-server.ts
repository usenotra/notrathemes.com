import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import type { Page } from "playwright";

import { REPO_PATHS } from "./paths";

const START_TIMEOUT_MS = 120_000;

/** Built sites at <url>/<id>, instead of starting a preview for each. */
const demosUrl = process.env.DEMOS_URL;
const devCommand = process.env.NOTRA_DEV ?? "npx --yes notra@latest dev";

/** A port nothing uses, so two runs at once never look at each other's theme. */
async function freePort(): Promise<number> {
  const probe = Bun.serve({ port: 0, fetch: () => new Response() });
  const { port } = probe;
  await probe.stop(true);
  if (!port) {
    throw new Error("No free port for the preview.");
  }
  return port;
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

/**
 * Opens a page as a published site shows it. `notra dev` can load Notra's own
 * CSS after the theme's, which undoes some widths, so the theme goes last again.
 */
export async function openPage(page: Page, id: string, url: string) {
  const response = await page.goto(url, { waitUntil: "load" });
  if (!response?.ok()) {
    throw new Error(`${id}: ${url} returned ${response?.status()}`);
  }
  if (!demosUrl) {
    const folder = join(REPO_PATHS.previews, id, "themes", id);
    const names = await readdir(folder).catch(() => []);
    for (const name of names.filter((file) => file.endsWith(".css")).sort()) {
      await page.addStyleTag({
        content: await readFile(join(folder, name), "utf8"),
      });
    }
  }
  await page.evaluate(() => document.fonts.ready);
}

/** Runs a task against a theme's demo site and stops the site again. */
export async function withPreview(
  id: string,
  task: (origin: string) => Promise<void>
) {
  if (demosUrl) {
    await task(`${demosUrl}/${id}`);
    return;
  }
  const port = await freePort();
  const source = join(REPO_PATHS.previews, id);
  const server = spawn(`${devCommand} --source "${source}" --port ${port}`, {
    shell: true,
    stdio: "ignore",
    detached: true,
  });
  try {
    const origin = `http://localhost:${port}`;
    await waitFor(`${origin}/blog`);
    await task(origin);
  } finally {
    if (server.pid) {
      process.kill(-server.pid);
    }
  }
}
