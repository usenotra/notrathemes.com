import Link from "next/link";

import { buttonClass } from "@/components/button";
import { CopyCommand } from "@/components/copy-command";
import { HeroCanvas } from "@/components/hero-canvas";
import { PageHero } from "@/components/page-hero";
import { ThemeGallery } from "@/components/theme-gallery";
import { findTheme, pickableThemes, summarize } from "@/utils/themes";

/** The gallery. initialId opens that theme's dialog, for /themes/<id> links. */
export function HomePage({ initialId }: { initialId?: string }) {
  const themes = pickableThemes().map(summarize);
  const extra = findTheme(initialId);
  const all =
    extra && !themes.some((theme) => theme.id === extra.id)
      ? [...themes, summarize(extra)]
      : themes;
  const starter = findTheme("starter");
  return (
    <main id="main">
      <PageHero
        media={<HeroCanvas themes={themes} />}
        subtitle="Free, open source themes for your blog and changelog. Add one in a click and preview it before you publish."
        title={
          <>
            Give your blog a <span className="text-violet-title">new look</span>
          </>
        }
      >
        <a className={buttonClass({ size: "lg" })} href="#themes">
          Browse themes
        </a>
        <Link
          className={buttonClass({ variant: "light", size: "lg" })}
          href="/build"
        >
          Make your own
        </Link>
      </PageHero>

      <section
        aria-labelledby="themes-title"
        className="page scroll-mt-8 pt-20 lg:pt-28"
        id="themes"
      >
        <div className="mb-10 grid gap-2 lg:mb-12">
          <h2
            className="font-display m-0 text-[2rem] leading-[1.15] font-medium tracking-[-0.02em] lg:text-[2.5rem]"
            id="themes-title"
          >
            Pick a theme
          </h2>
          <p className="text-muted-foreground m-0 text-base font-medium sm:text-lg">
            Click one to see its blog, changelog and posts in light and dark.
          </p>
        </div>
        <ThemeGallery
          extra={starter ? [summarize(starter)] : []}
          initialId={initialId}
          themes={all}
        />
      </section>

      <section aria-labelledby="yours-title" className="page pt-24 lg:pt-32">
        <div className="canvas-empty flex-col gap-4 px-4 py-14 text-center lg:py-20">
          <h2
            className="font-display text-foreground m-0 text-[2rem] leading-[1.15] font-medium tracking-[-0.02em] lg:text-[2.5rem]"
            id="yours-title"
          >
            Make your own theme
          </h2>
          <p className="m-0 max-w-[30rem] text-base font-medium text-balance sm:text-lg">
            Copy the starter theme and add your colors and fonts. To share it
            here, open a pull request.
          </p>
          <div className="w-full max-w-sm pt-3">
            <CopyCommand command="npx notra themes add starter" />
          </div>
          <Link className={buttonClass({ variant: "light" })} href="/build">
            Read the guide
          </Link>
        </div>
      </section>
    </main>
  );
}
