/**
 * Opens the demo blog and changelog in one theme and updates them on every
 * save.
 *
 *   bun run preview acme
 *   bun run preview acme --port 4400
 *
 * Set NOTRA_DEV to use a local checkout, as in screenshots.ts.
 */
import { spawn } from "node:child_process";
import { watch } from "node:fs";
import { copyFile } from "node:fs/promises";
import { join } from "node:path";

import { THEME_NAME } from "@notra-themes/core/constants/theme";

import { REPO_PATHS } from "./paths";

const [name = "", ...flags] = process.argv.slice(2);
const source = join(REPO_PATHS.registry, name);
if (
  !(
    THEME_NAME.test(name) &&
    (await Bun.file(join(source, "theme.json")).exists())
  )
) {
  console.error("Usage: bun run preview <theme> [--port <port>]");
  process.exit(1);
}

const sync = Bun.spawnSync(["bun", "scripts/sync-previews.ts"], {
  cwd: REPO_PATHS.root,
  stdout: "ignore",
  stderr: "inherit",
});
if (!sync.success) {
  process.exit(1);
}

const preview = join(REPO_PATHS.previews, name);
watch(source, async (_event, file) => {
  if (file?.endsWith(".css") || file === "theme.json") {
    // An editor can replace the file, so it may be gone for a moment.
    await copyFile(
      join(source, file),
      join(preview, "themes", name, file)
    ).catch(() => undefined);
  }
});

const [command = "", ...args] = (
  process.env.NOTRA_DEV ?? "npx -y notra@latest dev"
).split(" ");
spawn(command, [...args, "--source", preview, ...flags], {
  stdio: "inherit",
}).on("exit", (code) => process.exit(code ?? 0));
