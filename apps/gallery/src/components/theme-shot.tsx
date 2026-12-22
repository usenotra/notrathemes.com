import type { ShotPage } from "@notra-themes/core/types/theme";
import { cn } from "cn";
import Image from "next/image";

import type { Mode } from "@/types/gallery";

interface ThemeShotProps {
  id: string;
  title: string;
  page: ShotPage;
  /** Above the fold: load it first. */
  priority?: boolean;
  className?: string;
}

/** A theme's screenshot in a product frame, in the site's mode. */
export function ThemeShot({
  id,
  title,
  page,
  priority = false,
  className,
}: ThemeShotProps) {
  const image = (mode: Mode, hide: string) => (
    <Image
      alt={`The ${title} theme's ${page} page in ${mode} mode`}
      className={hide}
      height={1120}
      key={mode}
      preload={priority}
      sizes="(min-width: 72rem) 66rem, 100vw"
      src={`/shots/${id}/${page}-${mode}.jpg`}
      width={1280}
    />
  );
  return (
    <div className={cn("shot product-frame", className)}>
      {image("light", "dark:hidden")}
      {image("dark", "hidden dark:block")}
    </div>
  );
}
