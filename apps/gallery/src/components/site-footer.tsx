import Image from "next/image";
import Link from "next/link";

import { Dither } from "@/components/dither";
import { GitHubIcon } from "@/components/icons";
import { NotraMark } from "@/components/notra-mark";
import { ThemeLink } from "@/components/theme-link";
import {
  DOCS_BUILD_URL,
  DOCS_THEMES_URL,
  GITHUB_REPO,
  NOTRA_SIGNUP_URL,
  NOTRA_SITES_URL,
  PRIVACY_URL,
} from "@/constants/site";
import { pickableThemes } from "@/utils/themes";

const HEADING =
  "text-violet-deep m-0 mb-4 text-[15px] font-medium tracking-[-0.01em]";
const LINK =
  "text-ink-75 hover:text-violet-deep text-[15px] tracking-[-0.01em] transition-colors";

/** The lavender usenotra.com footer, with the dither and the wordmark. */
export function SiteFooter() {
  const themes = pickableThemes().filter((theme) => theme.id !== "starter");
  return (
    <footer className="mt-28 px-3 sm:mt-36 sm:px-6">
      <div className="footer-wash relative isolate overflow-clip rounded-t-3xl">
        <Dither
          className="top-auto h-[26rem] [mask-image:linear-gradient(to_bottom,transparent,black_45%)]"
          color="#8B5CF64D"
          scale={0.73}
          speed={0.57}
        />
        <div className="relative mx-auto grid max-w-[87rem] gap-12 px-6 pt-14 pb-[min(26vw,23rem)] sm:px-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:px-14">
          <div className="grid content-start gap-5">
            <Link
              className="font-display flex items-center gap-2 text-[1.25rem] font-medium tracking-[-0.01em]"
              href="/"
            >
              <NotraMark />
              Notra Themes
            </Link>
            <p className="text-ink-75 m-0 max-w-72 text-[15px] leading-6">
              Open source themes for Notra Sites. Pick one, or make your own.
            </p>
            <a
              aria-label="notra-themes on GitHub"
              className="text-subtle hover:text-foreground w-fit transition-colors"
              href={GITHUB_REPO}
            >
              <GitHubIcon />
            </a>
            <p className="text-ink-60 m-0 text-[13px]">
              © {new Date().getFullYear()} Notra, Inc. Themes are MIT licensed.
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-16 gap-y-10 sm:grid-cols-3"
          >
            <div>
              <h2 className={HEADING}>Themes</h2>
              <ul className="m-0 grid list-none gap-3 p-0">
                {themes.map((theme) => (
                  <li key={theme.id}>
                    <ThemeLink className={LINK} id={theme.id}>
                      {theme.title}
                    </ThemeLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={HEADING}>Make a theme</h2>
              <ul className="m-0 grid list-none gap-3 p-0">
                <li>
                  <Link className={LINK} href="/build">
                    Guide
                  </Link>
                </li>
                <li>
                  <ThemeLink className={LINK} id="starter">
                    Starter theme
                  </ThemeLink>
                </li>
                <li>
                  <a
                    className={LINK}
                    href={`${GITHUB_REPO}/blob/main/CONTRIBUTING.md`}
                  >
                    Contributing
                  </a>
                </li>
                <li>
                  <a className={LINK} href={DOCS_BUILD_URL}>
                    Theme docs
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className={HEADING}>Notra</h2>
              <ul className="m-0 grid list-none gap-3 p-0">
                <li>
                  <a className={LINK} href={NOTRA_SITES_URL}>
                    Notra Sites
                  </a>
                </li>
                <li>
                  <a className={LINK} href={DOCS_THEMES_URL}>
                    Docs
                  </a>
                </li>
                <li>
                  <a className={LINK} href="https://www.usenotra.com/pricing">
                    Pricing
                  </a>
                </li>
                <li>
                  <a className={LINK} href="https://www.usenotra.com/changelog">
                    Changelog
                  </a>
                </li>
                <li>
                  <a className={LINK} href={NOTRA_SIGNUP_URL}>
                    Sign up
                  </a>
                </li>
                <li>
                  <a className={LINK} href={PRIVACY_URL}>
                    Privacy
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <Image
          alt=""
          unoptimized
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full max-w-none translate-y-[22%] px-4 select-none"
          height={536}
          src="/brand/footer-wordmark.svg"
          width={1748}
        />
      </div>
    </footer>
  );
}
