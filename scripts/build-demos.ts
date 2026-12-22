/**
 * Builds every theme's preview site as static files into .demos/, for the live
 * demos at notrathemes.com/demo/<id>. They run as their own Vercel project
 * (notra-themes-demos), and the gallery serves them under /demo.
 *
 *   NOTRA_SITES="bun ../notra/apps/sites-builder/compiler/cli.ts" bun run demos
 *   vercel deploy .demos --prod
 *
 * NOTRA_SITES is the command that starts the Notra Sites compiler.
 */
import { copyFile, cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { REGISTRY_HOMEPAGE } from "@notra-themes/core/constants/theme";
import { buildRegistry } from "@notra-themes/core/utils/registry";

import { REPO_PATHS } from "./paths";

const compiler = process.env.NOTRA_SITES;
if (!compiler) {
  console.error(
    "Set NOTRA_SITES to the command that starts the Notra Sites compiler."
  );
  process.exit(1);
}

const { gallery } = await buildRegistry(REPO_PATHS.registry);
const work = await mkdtemp(join(tmpdir(), "notra-themes-demos-"));

try {
  for (const { id } of gallery) {
    const out = join(work, id);
    const build = Bun.spawnSync(
      [
        ...compiler.split(" "),
        "build",
        "--source",
        join(REPO_PATHS.previews, id),
        "--out",
        out,
        "--origin",
        REGISTRY_HOMEPAGE,
        "--mount",
        `blog=/demo/${id}/blog`,
        "--mount",
        `changelog=/demo/${id}/changelog`,
      ],
      { cwd: REPO_PATHS.root }
    );
    if (!build.success) {
      throw new Error(`${id} didn't build:\n${build.stderr.toString()}`);
    }
    console.log(`demo/${id}`);
  }

  await rm(join(REPO_PATHS.demos, "demo"), { recursive: true, force: true });
  await mkdir(REPO_PATHS.demos, { recursive: true });
  for (const { id } of gallery) {
    await cp(join(work, id), REPO_PATHS.demos, { recursive: true });
  }
  await copyFile(
    join(REPO_PATHS.demos, "demo/notra/blog/404.html"),
    join(REPO_PATHS.demos, "404.html")
  );
  await writeFile(
    join(REPO_PATHS.demos, "vercel.json"),
    JSON.stringify(
      {
        framework: null,
        trailingSlash: false,
        headers: [
          {
            source: "/(.*)",
            headers: [{ key: "X-Robots-Tag", value: "noindex" }],
          },
        ],
        redirects: [
          {
            source: "/demo/:id",
            destination: "/demo/:id/blog",
            permanent: false,
          },
        ],
      },
      null,
      2
    )
  );
} finally {
  await rm(work, { recursive: true, force: true });
}
