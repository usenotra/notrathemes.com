import { ThemeLink } from "@/components/theme-link";
import { ThemeShot } from "@/components/theme-shot";
import type { ThemeSummary } from "@/types/gallery";

interface ThemeCardProps {
  theme: ThemeSummary;
  priority?: boolean;
}

export function ThemeCard({ theme, priority = false }: ThemeCardProps) {
  return (
    <ThemeLink
      className="theme-card feature-card group flex flex-col gap-2 overflow-hidden p-6 pb-0 transition-shadow sm:p-[35px] sm:pb-0"
      id={theme.id}
      scroll={false}
    >
      <div className="grid gap-2">
        <h3 className="m-0 text-lg leading-6 font-medium tracking-[-0.015em] sm:text-[1.5625rem] sm:leading-8">
          {theme.title}
        </h3>
        <p className="text-muted-foreground m-0 text-base leading-6">
          {theme.description}
        </p>
      </div>
      {/* The padding keeps the frame's shadow inside the mask, which would cut it off. */}
      <div className="-mx-6 mt-auto [mask-image:linear-gradient(to_bottom,black_72%,transparent)] px-6 pt-6">
        <ThemeShot
          className="rounded-b-none"
          id={theme.id}
          page="blog"
          priority={priority}
          title={theme.title}
        />
      </div>
    </ThemeLink>
  );
}
