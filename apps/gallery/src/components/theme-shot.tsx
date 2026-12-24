import type { ShotPage } from "@notra-themes/core/types/theme";
import { cn } from "cn";
import Image from "next/image";

import type { Mode } from "@/types/gallery";

interface ThemeShotProps {
  id: string;
  title: string;
  page: ShotPage;
  sizes: string;
}

/**
 * A theme's screenshot in the site's mode. The other mode sits in the same
 * cell, hidden but loaded, so switching is instant.
 */
export function ThemeShot({ id, title, page, sizes }: ThemeShotProps) {
  const image = (mode: Mode, hide: string) => (
    <Image
      alt={`The ${title} theme's ${page} page in ${mode} mode`}
      className={cn("[grid-area:1/1]", hide)}
      height={1120}
      loading="lazy"
      sizes={sizes}
      src={`/shots/${id}/${page}-${mode}.jpg`}
      width={1280}
    />
  );
  return (
    <span className="shot grid">
      {image("light", "dark:invisible")}
      {image("dark", "invisible dark:visible")}
    </span>
  );
}
