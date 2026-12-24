import { cn } from "cn";

import { Dither } from "@/components/dither";
import type { PageHeroProps } from "@/types/gallery";

/** The rounded lavender hero every page opens on, like MarketingHeroWash on usenotra.com. */
export function PageHero({
  title,
  subtitle,
  children,
  compact = false,
}: PageHeroProps) {
  return (
    <section className="w-full px-3 pt-3 sm:px-6 sm:pt-6">
      <div className="wash">
        <Dither />
        <div
          className={cn(
            "relative flex flex-col items-center gap-5 px-6 text-center md:px-24",
            compact
              ? "pt-28 pb-14 lg:pt-36 lg:pb-20"
              : "pt-32 pb-20 lg:pt-40 lg:pb-28"
          )}
        >
          <h1 className="font-display m-0 max-w-[56.875rem] text-[2.5rem] leading-[1.08] font-medium tracking-[-0.015em] text-balance sm:text-[3.25rem] lg:text-[4rem] lg:leading-[1.12]">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-ink-75 m-0 max-w-[42.875rem] text-lg leading-7 font-medium text-balance">
              {subtitle}
            </p>
          ) : null}
          {children ? (
            <div className="flex flex-col items-center gap-5 pt-3 sm:flex-row sm:gap-7">
              {children}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
