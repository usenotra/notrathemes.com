import { Selection } from "@/components/selection";
import { ThemeLink } from "@/components/theme-link";
import { ThemeShot } from "@/components/theme-shot";
import type { ThemeSummary } from "@/types/gallery";

export function ThemeCard({ theme }: { theme: ThemeSummary }) {
  return (
    <ThemeLink className="theme-card" id={theme.id} scroll={false}>
      <h3 className="m-0 text-xl leading-7 font-medium tracking-[-0.015em]">
        {theme.title}
      </h3>
      <p className="text-muted-foreground m-0 mb-4 text-[15px] leading-6 text-pretty">
        {theme.description}
      </p>
      <span className="canvas-surface mt-auto">
        <ThemeShot
          id={theme.id}
          page="blog"
          sizes="(min-width: 75rem) 35rem, (min-width: 48rem) 46vw, 92vw"
          title={theme.title}
        />
        <Selection pill={`Open ${theme.title}`} />
      </span>
    </ThemeLink>
  );
}
