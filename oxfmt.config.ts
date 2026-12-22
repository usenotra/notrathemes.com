import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...ultracite.ignorePatterns,
    "apps/gallery/next-env.d.ts",
    "apps/gallery/src/data/themes.gen.ts",
    "apps/gallery/src/components/marketing-button*.tsx",
    "apps/gallery/src/components/segmented-control/**",
    "previews/**",
    "**/*.{md,mdx}",
  ],
});
