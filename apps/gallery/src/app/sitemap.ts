import type { MetadataRoute } from "next";

import { SITE_URL } from "@/constants/site";
import { THEMES } from "@/data/themes.gen";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/build",
    ...THEMES.map((theme) => `/themes/${theme.id}`),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
