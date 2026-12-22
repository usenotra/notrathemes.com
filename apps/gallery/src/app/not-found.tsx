import Link from "next/link";

import { buttonClass } from "@/components/button";
import { PageHero } from "@/components/page-hero";

export default function NotFound() {
  return (
    <main id="main">
      <PageHero
        compact
        subtitle="This page doesn't exist. Every theme is in the gallery."
        title="No theme here"
      >
        <Link className={buttonClass({ size: "lg" })} href="/">
          Browse themes
        </Link>
      </PageHero>
    </main>
  );
}
