import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HomePage } from "@/components/home-page";
import { THEMES } from "@/data/themes.gen";
import { themeMeta } from "@/utils/seo";
import { findTheme } from "@/utils/themes";

interface ThemePageProps {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return THEMES.map((theme) => ({ id: theme.id }));
}

export async function generateMetadata({
  params,
}: ThemePageProps): Promise<Metadata> {
  const theme = findTheme((await params).id);
  return theme ? themeMeta(theme) : {};
}

/** A theme's link opens the gallery with that theme's dialog already open. */
export default async function ThemePage({ params }: ThemePageProps) {
  const { id } = await params;
  if (!findTheme(id)) {
    notFound();
  }
  return <HomePage initialId={id} />;
}
