import type { Metadata } from "next";
import Link from "next/link";

import { buttonClass } from "@/components/button";
import { PageHero } from "@/components/page-hero";
import { SelectedText } from "@/components/selected-text";
import { SITE_NAME } from "@/constants/site";

export const metadata: Metadata = {
  title: `Page not found · ${SITE_NAME}`,
};

export default function NotFound() {
  return (
    <main id="main">
      <PageHero
        compact
        subtitle="This page doesn't exist. Every theme is in the gallery."
        title={<SelectedText>No theme here</SelectedText>}
      >
        <Link className={buttonClass({ size: "lg" })} href="/">
          Browse themes
        </Link>
      </PageHero>
    </main>
  );
}
