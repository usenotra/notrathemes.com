import Link from "next/link";

import { buttonClass } from "@/components/button";
import { CopyCommand } from "@/components/copy-command";
import { Dither } from "@/components/dither";
import { PageHero } from "@/components/page-hero";
import { SelectedText } from "@/components/selected-text";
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
        subtitle="Free, open source themes for your blog and changelog. Add one in a click and preview it before you publish."
        title={
          <>
            Give your blog a{" "}
            <SelectedText>
              <span className="text-violet-title">new look</span>
            </SelectedText>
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

      <section aria-labelledby="yours-title" className="page pt-20 lg:pt-28">
        <div className="wash">
          <Dither />
          <div className="relative flex flex-col items-center gap-5 px-6 py-16 text-center lg:py-24">
            <h2
              className="font-display m-0 text-[2.25rem] leading-[1.12] font-medium tracking-[-0.015em] text-balance sm:text-[2.75rem] lg:text-[3.25rem]"
              id="yours-title"
            >
              Make your{" "}
              <SelectedText>
                <span className="text-violet-title">own theme</span>
              </SelectedText>
            </h2>
            <p className="text-ink-75 m-0 max-w-[32rem] text-lg leading-7 font-medium text-balance">
              Copy the starter theme and add your colors and fonts. To share it
              here, open a pull request.
            </p>
            {/* Above the headline's selection, which can be dragged over it. */}
            <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6 pt-3">
              <div className="grid w-full max-w-xs grid-cols-[minmax(0,1fr)]">
                <CopyCommand command="npx notra themes add starter" />
              </div>
              <Link className={buttonClass({ size: "lg" })} href="/build">
                Read the guide
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
