import Link from "next/link";

import { ButtonLink, buttonClass } from "@/components/button";
import { CopyCommand } from "@/components/copy-command";
import { Dither } from "@/components/dither";
import { PageHero } from "@/components/page-hero";
import { ThemeGallery } from "@/components/theme-gallery";
import { GITHUB_REPO } from "@/constants/site";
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
        eyebrow={
          <p className="text-ink-75 m-0 inline-flex items-center gap-2 rounded-full bg-white py-1 pr-3.5 pl-1 text-[13px] font-medium shadow-[0_0_0_1px_#ECECEC,0_1px_2px_#28282814] dark:bg-[#3A3353] dark:shadow-[0_0_0_1px_#ffffff1a]">
            <span className="bg-primary rounded-full px-2 py-0.5 text-white">
              New
            </span>
            Themes for Notra Sites
          </p>
        }
        subtitle="Free, open source themes for your blog and changelog. Add one in a click and preview it before you publish."
        title={
          <>
            Give your blog a <span className="text-primary">new look</span>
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
        className="page scroll-mt-8 pt-24 lg:pt-36"
        id="themes"
      >
        <div className="mb-12 grid gap-2">
          <h2
            className="font-display m-0 text-[2rem] leading-[1.15] font-medium tracking-[-0.02em] sm:text-[2.25rem] lg:text-[3.0625rem] lg:leading-[3.5rem]"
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

      <section className="mt-28 px-3 sm:px-6 lg:mt-40">
        <div className="wash mx-auto max-w-[87rem] bg-[linear-gradient(180deg,#C8B2EE40,#C8B2EE80)] dark:bg-[#231D3A] dark:bg-none">
          <Dither
            className="top-auto h-[70%] [mask-image:linear-gradient(to_bottom,transparent,black_40%)]"
            color="#8B5CF62D"
            speed={0.7}
          />
          <div className="relative flex flex-col items-center gap-5 px-6 py-20 text-center lg:py-28">
            <h2 className="font-display m-0 max-w-[48rem] text-[2.25rem] leading-[1.1] font-medium tracking-[-0.04em] text-balance sm:text-5xl lg:text-[4rem]">
              Make your own theme
            </h2>
            <p className="m-0 max-w-[34rem] text-base leading-6 font-medium text-balance opacity-90 sm:text-lg sm:leading-[1.4]">
              Copy the starter theme and add your colors and fonts. To share it
              here, open a pull request.
            </p>
            <div className="flex flex-col items-center gap-5 pt-3 sm:flex-row sm:gap-7">
              <Link className={buttonClass()} href="/build">
                Read the guide
              </Link>
              <ButtonLink
                href={`${GITHUB_REPO}/blob/main/CONTRIBUTING.md`}
                variant="light"
              >
                Contributing guide
              </ButtonLink>
            </div>
            <div className="mt-4 w-full max-w-sm">
              <CopyCommand
                command="npx notra themes add starter"
                theme="starter"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
