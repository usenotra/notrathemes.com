import Link from "next/link";

import { buttonClass } from "@/components/button";
import { PageHero } from "@/components/page-hero";
import { Selection } from "@/components/selection";

export default function NotFound() {
  return (
    <main id="main">
      <PageHero
        compact
        subtitle="This page doesn't exist. Every theme is in the gallery."
        title={
          <span
            className="relative inline-block px-4 pt-1 pb-2 sm:px-6"
            data-selected
          >
            No theme here
            <Selection />
          </span>
        }
      >
        <Link className={buttonClass({ size: "lg" })} href="/">
          Browse themes
        </Link>
      </PageHero>
    </main>
  );
}
