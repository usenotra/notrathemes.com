/**
 * Finds text people can't read. Reading CSS can't prove that: there are too
 * many ways to cover or fade something. So this photographs a page with and
 * without its text and measures the difference where the text should be.
 */
import type { Page } from "playwright";

const MIN_CONTRAST = 3;
/** More of the window than this under a sticky navbar leaves too little to read. */
const MAX_NAVBAR = 0.35;
/** Text a theme may never hide. It can leave out the rest, like dates or excerpts. */
const REQUIRED =
  "#footer a, #notra-attribution, .mdx-content > p, .mdx-content > h2";
const NO_TEXT = `*, *::before, *::after {
  color: transparent !important;
  -webkit-text-fill-color: transparent !important;
  text-decoration-color: transparent !important;
  text-shadow: none !important;
  transition: none !important;
}`;

interface TextBox {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Runs in the page, so it can't use anything from outside. */
function readPage({ required, max }: { required: string; max: number }) {
  const problems: string[] = [];
  const boxes: TextBox[] = [];
  const short = (text: string | null) =>
    (text ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
  const seen = new Set<Element>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const element = node.parentElement;
    if (
      !(element && /[\p{L}\p{N}]/u.test(node.textContent ?? "")) ||
      element.closest(
        "[aria-hidden=true], .sr-only, .code-block, script, style, noscript"
      ) ||
      !element.checkVisibility({ visibilityProperty: true })
    ) {
      continue;
    }
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) {
      let { left, right, top, bottom } = rect;
      for (
        let parent: Element | null = element;
        parent && parent !== document.body;
        parent = parent.parentElement
      ) {
        if (getComputedStyle(parent).overflow !== "visible") {
          const clip = parent.getBoundingClientRect();
          left = Math.max(left, clip.left);
          right = Math.min(right, clip.right);
          top = Math.max(top, clip.top);
          bottom = Math.min(bottom, clip.bottom);
        }
      }
      // The skip link waits above the page until someone tabs to it.
      const onPage = right + window.scrollX > 0 && bottom + window.scrollY > 0;
      if (onPage && right - left > 3 && bottom - top > 5) {
        for (
          let parent: Element | null = element;
          parent;
          parent = parent.parentElement
        ) {
          seen.add(parent);
        }
        boxes.push({
          text: short(node.textContent),
          x: left + window.scrollX,
          y: top + window.scrollY,
          width: right - left,
          height: bottom - top,
        });
      }
    }
  }
  for (const element of Array.from(document.querySelectorAll(required))) {
    if (/[\p{L}\p{N}]/u.test(element.textContent ?? "") && !seen.has(element)) {
      problems.push(`"${short(element.textContent)}" is hidden`);
    }
  }
  if (!document.querySelector("#footer")) {
    problems.push("the footer is missing");
  }
  const navbar = document.querySelector("#navbar")?.getBoundingClientRect();
  if (navbar && navbar.height > window.innerHeight * max) {
    problems.push("the navbar takes up too much of the window");
  }
  for (const link of Array.from(document.querySelectorAll("#footer a"))) {
    link.scrollIntoView({ block: "center", behavior: "instant" });
    const box = link.getBoundingClientRect();
    const hit = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2
    );
    if (box.width > 0 && !(hit && (link.contains(hit) || hit.contains(link)))) {
      problems.push(`"${short(link.textContent)}" can't be clicked`);
    }
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  return { boxes, problems };
}

/** Runs in an empty page, whose canvas reads the screenshots. */
async function measure({
  boxes,
  shots,
}: {
  boxes: TextBox[];
  shots: string[];
}) {
  const pixels = await Promise.all(
    shots.map(async (shot) => {
      const blob = await (await fetch(`data:image/png;base64,${shot}`)).blob();
      const image = await createImageBitmap(blob);
      const context = new OffscreenCanvas(image.width, image.height).getContext(
        "2d"
      );
      if (!context) {
        throw new Error("This browser has no canvas.");
      }
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, image.width, image.height);
    })
  );
  const [shown, blank] = pixels;
  if (!(shown && blank)) {
    throw new Error("Two screenshots are needed.");
  }
  const channel = (value: number) =>
    value <= 10 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4;
  const light = ({ data }: ImageData, at: number) =>
    0.2126 * channel(data[at] ?? 0) +
    0.7152 * channel(data[at + 1] ?? 0) +
    0.0722 * channel(data[at + 2] ?? 0);
  return boxes.map((box) => {
    let best = 1;
    const right = Math.min(shown.width, box.x + box.width);
    const bottom = Math.min(shown.height, blank.height, box.y + box.height);
    for (let y = Math.max(0, Math.floor(box.y)); y < bottom; y++) {
      for (let x = Math.max(0, Math.floor(box.x)); x < right; x++) {
        const at = (y * shown.width + x) * 4;
        const a = light(shown, at);
        const b = light(blank, at);
        best = Math.max(
          best,
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
        );
      }
    }
    return best;
  });
}

/** What can't be read on the open page. `canvas` is any other page of the browser. */
export async function findUnreadable(
  page: Page,
  canvas: Page
): Promise<string[]> {
  // An image that loads late moves the text away from where it was measured.
  await page.evaluate(async () => {
    const images = Array.from(document.images);
    for (const image of images) {
      image.loading = "eager";
    }
    await Promise.all(images.map((image) => image.decode().catch(() => null)));
  });
  const { boxes, problems } = await page.evaluate(readPage, {
    required: REQUIRED,
    max: MAX_NAVBAR,
  });
  const shoot = async () =>
    (
      await page.screenshot({ fullPage: true, animations: "disabled" })
    ).toString("base64");
  const shown = await shoot();
  const style = await page.addStyleTag({ content: NO_TEXT });
  const blank = await shoot();
  await style.evaluate((element) => (element as Element).remove());
  const contrasts = await canvas.evaluate(measure, {
    boxes,
    shots: [shown, blank],
  });
  const faint = new Map<string, number>();
  for (const [index, { text }] of boxes.entries()) {
    const contrast = contrasts[index] ?? 1;
    if (contrast < MIN_CONTRAST) {
      faint.set(text, Math.min(contrast, faint.get(text) ?? contrast));
    }
  }
  return [
    ...problems,
    ...Array.from(
      faint,
      ([text, contrast]) =>
        `"${text}" can't be read: its contrast is ${contrast.toFixed(1)}, and it needs ${MIN_CONTRAST}`
    ),
  ];
}
