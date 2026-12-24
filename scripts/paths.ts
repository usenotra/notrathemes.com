import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

export const REPO_PATHS = {
  root,
  registry: `${root}registry`,
  registryOut: `${root}apps/gallery/public/r`,
  galleryData: `${root}apps/gallery/src/data/themes.gen.ts`,
  schema: `${root}schemas/theme.json`,
  demoContent: `${root}content/demo`,
  previews: `${root}previews`,
  displayFont: `${root}apps/gallery/public/fonts/satoshi-variable.woff2`,
  demos: `${root}apps/demos/dist`,
  shots: `${root}apps/gallery/public/shots`,
} as const;
