import type { GalleryTheme } from "@notra-themes/core/types/theme";
import type { Metadata } from "next";

import { SITE_NAME } from "@/constants/site";

interface PageMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
}

/** title, description, canonical, Open Graph and Twitter tags for one page. */
export function pageMeta({
  title,
  description,
  path,
  image = "/og.png",
}: PageMeta): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: path,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, width: 1200, height: 630 }],
    },
  };
}

export function themeTitle(theme: { title: string }): string {
  return `${theme.title}, a theme for Notra Sites · ${SITE_NAME}`;
}

export function themeMeta(theme: GalleryTheme): Metadata {
  return pageMeta({
    title: themeTitle(theme),
    description: `${theme.manifest.description ?? ""} ${theme.audience}`,
    path: `/themes/${theme.id}`,
    image: `/og/${theme.id}`,
  });
}
