/**
 * Opens a theme's demo site at common window sizes and looks for text on top
 * of other text, for the changelog's navigator on top of the releases, and for
 * text that is hidden, covered or too faint to read.
 *
 *   bun run overlaps              every theme
 *   bun run overlaps acme         only this one
 *
 * It takes NOTRA_DEV and DEMOS_URL like screenshots.ts.
 */
import { SHOT_MODES, SHOT_PATHS } from "@notra-themes/core/constants/theme";
import { buildRegistry } from "@notra-themes/core/utils/registry";
import type { Page } from "playwright";
import { chromium } from "playwright";

import { REPO_PATHS } from "./paths";
import { openPage, withPreview } from "./preview-server";
import { findUnreadable } from "./unreadable";

const WIDTHS = [1920, 1440, 1366, 1280, 1024, 768, 390, 320];
const SCROLLS = [0, 900, 2600];
const READING_WIDTHS = [1280, 390];

/** Runs in the page, so it can't use anything from outside. */
function findOverlaps(): string[] {
  const found = new Set<string>();
  const boxes: {
    left: number;
    right: number;
    top: number;
    bottom: number;
    element: Element;
    text: string;
  }[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const element = node.parentElement;
    // Content scrolls below the sticky navbar, and a code block's label is Notra's.
    if (
      !(element && node.textContent?.trim()) ||
      element.closest(
        "#navbar, .code-block-actions, [aria-hidden=true], .sr-only, script, style"
      ) ||
      !element.checkVisibility({
        opacityProperty: true,
        visibilityProperty: true,
      })
    ) {
      continue;
    }
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) {
      // Lines may touch: only the middle of the letters counts.
      const box = {
        left: rect.left,
        right: rect.right,
        top: rect.top + rect.height * 0.2,
        bottom: rect.bottom - rect.height * 0.2,
        element,
        text: node.textContent.trim().slice(0, 30),
      };
      for (
        let parent: Element | null = element;
        parent && parent !== document.body;
        parent = parent.parentElement
      ) {
        if (getComputedStyle(parent).overflow !== "visible") {
          const clip = parent.getBoundingClientRect();
          box.left = Math.max(box.left, clip.left);
          box.right = Math.min(box.right, clip.right);
          box.top = Math.max(box.top, clip.top);
          box.bottom = Math.min(box.bottom, clip.bottom);
        }
      }
      if (box.right > box.left + 1 && box.bottom > box.top + 1) {
        boxes.push(box);
      }
    }
  }
  boxes.sort((a, b) => a.top - b.top);
  for (const [index, a] of boxes.entries()) {
    for (const b of boxes.slice(index + 1)) {
      if (b.top >= a.bottom) {
        break;
      }
      const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const high = Math.min(a.bottom, b.bottom) - b.top;
      if (a.element !== b.element && wide > 3 && high > 2) {
        found.add(`"${a.text}" and "${b.text}" overlap`);
      }
    }
  }
  const navigator = document.querySelector(".changelog-minimap");
  const releases = document.querySelector("[data-changelog-layout]");
  if (navigator?.checkVisibility() && releases) {
    const end = Math.max(
      ...Array.from(
        navigator.querySelectorAll("a, button"),
        (item) => item.getBoundingClientRect().right
      )
    );
    if (end > releases.getBoundingClientRect().left) {
      found.add(
        "the changelog's navigator covers the releases. Hide .changelog-minimap on windows this narrow, like registry/signal does"
      );
    }
  }
  return [...found];
}

/** Every problem, with the widths it shows up at. */
async function checkSite(page: Page, id: string, origin: string) {
  const found = new Map<string, Set<number>>();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of Object.values(SHOT_PATHS)) {
      await openPage(page, id, `${origin}${path}`);
      for (const scroll of SCROLLS) {
        await page.evaluate((top) => window.scrollTo(0, top), scroll);
        await page.waitForTimeout(60);
        for (const overlap of await page.evaluate(findOverlaps)) {
          const problem = `${path}: ${overlap}`;
          found.set(problem, (found.get(problem) ?? new Set()).add(width));
        }
      }
    }
  }
  return found;
}

/** What can't be read, in both modes, on a computer and a phone. */
async function checkReading(page: Page, id: string, origin: string) {
  const found = new Set<string>();
  const canvas = await page.context().newPage();
  for (const mode of SHOT_MODES) {
    await page.emulateMedia({ colorScheme: mode, reducedMotion: "reduce" });
    for (const width of READING_WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of Object.values(SHOT_PATHS)) {
        await openPage(page, id, `${origin}${path}`);
        for (const problem of await findUnreadable(page, canvas)) {
          found.add(`${path}: ${problem} (${mode}, ${width} px wide)`);
        }
      }
    }
  }
  await canvas.close();
  return found;
}

const only = process.argv.slice(2);
const { gallery } = await buildRegistry(REPO_PATHS.registry);
const themes = gallery.filter(
  (theme) =>
    theme.source === "registry" &&
    (only.length === 0 || only.includes(theme.id))
);
const unknown = only.filter((id) => !themes.some((theme) => theme.id === id));
if (unknown.length > 0) {
  console.error(
    `There is no theme in registry/ called ${unknown.join(" or ")}.`
  );
  process.exit(1);
}
const browser = await chromium.launch();
const failed: string[] = [];

try {
  for (const { id } of themes) {
    await withPreview(id, async (origin) => {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      const found = await checkSite(page, id, origin);
      const unreadable = await checkReading(page, id, origin);
      await context.close();
      for (const [problem, widths] of found) {
        console.error(
          `${id} ${problem} (at ${[...widths].join(", ")} px wide)`
        );
      }
      for (const problem of unreadable) {
        console.error(`${id} ${problem}`);
      }
      if (found.size + unreadable.size === 0) {
        console.log(`${id}: nothing overlaps and everything can be read`);
      } else {
        failed.push(id);
      }
    });
  }
} finally {
  await browser.close();
}
if (failed.length > 0) {
  console.error("Open the page at that width with bun run preview <theme>.");
  process.exit(1);
}
