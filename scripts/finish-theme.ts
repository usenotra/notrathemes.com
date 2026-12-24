/**
 * Everything a theme's pull request needs, in order: formatting, the generated
 * files, the screenshots and the checks CI runs.
 *
 *   bun run finish acme
 */
import {
  THEME_MANIFEST_FILE,
  THEME_NAME,
} from "@notra-themes/core/constants/theme";

import { REPO_PATHS } from "./paths";

const name = process.argv[2] ?? "";
const manifest = `${REPO_PATHS.registry}/${name}/${THEME_MANIFEST_FILE}`;
if (!(THEME_NAME.test(name) && (await Bun.file(manifest).exists()))) {
  console.error("Usage: bun run finish <theme>");
  process.exit(1);
}

const steps = [
  ["format"],
  ["themes:check"],
  ["registry:build"],
  ["previews:sync"],
  ["overlaps", name],
  ["shots", name],
  ["check"],
  ["test"],
];
for (const step of steps) {
  const result = Bun.spawnSync(["bun", "run", ...step], {
    stdio: ["ignore", "inherit", "inherit"],
  });
  if (!result.success) {
    console.error(
      `\nStopped at "bun run ${step.join(" ")}". Fix that and run bun run finish ${name} again.`
    );
    process.exit(1);
  }
}
console.log(`\n${name} is ready. Commit everything and open a pull request.`);
