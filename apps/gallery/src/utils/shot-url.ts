import type { ShotPage } from "@notra-themes/core/types/theme";

import type { Mode } from "@/types/gallery";

interface Shot {
  id: string;
  version: string;
  page: ShotPage;
  mode: Mode;
}

/** The version keeps image caches from showing a theme's old look after an update. */
export function shotUrl({ id, version, page, mode }: Shot): string {
  return `/shots/${id}/${page}-${mode}.jpg?v=${version}`;
}
