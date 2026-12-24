import { ThemeLink } from "@/components/theme-link";
import { ThemeShot } from "@/components/theme-shot";
import type { ThemeSummary } from "@/types/gallery";

export function ThemeCard({ theme }: { theme: ThemeSummary }) {
  return (
    <ThemeLink className="theme-card" id={theme.id} scroll={false}>
      <span className="grid gap-1.5">
        <h3 className="font-display m-0 text-2xl leading-8 font-medium tracking-[-0.015em]">
          {theme.title}
        </h3>
        <p className="text-muted-foreground m-0 text-base leading-6 text-pretty">
          {theme.description}
        </p>
      </span>
      <span className="card-surface mt-auto">
        <ThemeShot
          id={theme.id}
          page="blog"
          sizes="(min-width: 75rem) 32rem, (min-width: 48rem) 42vw, 86vw"
          title={theme.title}
          version={theme.version}
        />
      </span>
    </ThemeLink>
  );
}
