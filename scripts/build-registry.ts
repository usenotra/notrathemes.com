import { relative } from "node:path";

import {
  staleRegistryFiles,
  writeRegistry,
} from "@notra-themes/core/utils/registry-output";

import { REPO_PATHS } from "./paths";

const paths = {
  registryDir: REPO_PATHS.registry,
  outDir: REPO_PATHS.registryOut,
  dataFile: REPO_PATHS.galleryData,
};

if (process.argv.includes("--check")) {
  const stale = await staleRegistryFiles(paths);
  if (stale.length > 0) {
    for (const path of stale) {
      console.error(`${relative(REPO_PATHS.root, path)} is out of date.`);
    }
    console.error("Run bun run registry:build and commit the result.");
    process.exit(1);
  }
  console.log("Registry data is up to date.");
} else {
  const written = await writeRegistry(paths);
  for (const path of written) {
    console.log(`wrote ${relative(REPO_PATHS.root, path)}`);
  }
}
