/**
 * Downloads Satoshi, the gallery's display font, into apps/gallery/public/fonts/.
 * Its license allows using it on a website but not sharing the file in a
 * repository, so it isn't committed. Without it the gallery falls back to Inter.
 */
import { createHash } from "node:crypto";

import { REPO_PATHS } from "./paths";

const FONT_URL =
  "https://cdn.fontshare.com/wf/NWBQYJIM7GCZ5XWD7D26ARB3VDY55ZRT/K63EV2KZIGKLE7RANQ2U42S6SVHU5RJ7/X6XYTKIVDUW7GZTZPZNN4EUM5KH54KHF.woff2";
const FONT_SHA256 =
  "e739aff9b4d02c264341d6d4872edcda28e79373aeda936f659566a1cd3eb47f";

const font = Bun.file(REPO_PATHS.displayFont);

async function download() {
  const response = await fetch(FONT_URL, {
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`Fontshare answered ${response.status}`);
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (createHash("sha256").update(bytes).digest("hex") !== FONT_SHA256) {
    throw new Error("the file isn't the expected version");
  }
  await Bun.write(font, bytes);
}

if (!(await font.exists())) {
  try {
    await download();
    console.log("Downloaded Satoshi from Fontshare.");
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const message = `Couldn't download Satoshi: ${reason}.`;
    // The live site must not go out in the fallback font.
    if (process.env.VERCEL) {
      throw new Error(message, { cause: error });
    }
    console.warn(`${message} The gallery uses Inter instead.`);
  }
}
