import type { GalleryTheme } from "@notra-themes/core/types/theme";
import type { Metadata } from "next";

import { SITE_NAME } from "@/constants/site";

interface PageMeta {
  title: string;
  description: string;
  path: string;
}

/** title, description, canonical, Open Graph and Twitter tags for one page. */
export function pageMeta({ title, description, path }: PageMeta): Metadata {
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
      images: ["/og.png"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og.png"],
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
  });
}
