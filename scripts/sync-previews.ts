import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { previewDrift, previewFiles } from "@notra-themes/core/utils/previews";
import { buildRegistry } from "@notra-themes/core/utils/registry";

import { REPO_PATHS } from "./paths";

const check = process.argv.includes("--check");
let stale = 0;
const { gallery } = await buildRegistry(REPO_PATHS.registry);
const ids = new Set(gallery.map((theme) => theme.id));

for (const theme of gallery) {
  const dir = join(REPO_PATHS.previews, theme.id);
  const files = await previewFiles(
    REPO_PATHS.demoContent,
    theme.themeValue,
    theme.files
  );
  if (check) {
    const drift = await previewDrift(dir, files);
    for (const path of drift) {
      console.error(`previews/${theme.id}/${path} is out of date.`);
    }
    stale += drift.length;
    continue;
  }
  await rm(dir, { recursive: true, force: true });
  for (const [path, content] of files) {
    const target = join(dir, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }
  console.log(`previews/${theme.id}: ${files.size} files`);
}

for (const entry of await readdir(REPO_PATHS.previews)) {
  if (ids.has(entry)) {
    continue;
  }
  if (check) {
    console.error(`previews/${entry}/ has no theme.`);
    stale++;
  } else {
    await rm(join(REPO_PATHS.previews, entry), {
      recursive: true,
      force: true,
    });
    console.log(`removed previews/${entry}`);
  }
}

if (check) {
  if (stale > 0) {
    console.error("Run bun run previews:sync and commit the result.");
    process.exit(1);
  }
  console.log("Previews match content/demo and registry/.");
}
