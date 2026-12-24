/* oxlint-disable next/no-img-element -- next/og draws plain img tags and can't use next/image. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { THEMES } from "@/data/themes.gen";
import { findTheme } from "@/utils/themes";

const PUBLIC = join(process.cwd(), "public");

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return THEMES.map((theme) => ({ id: theme.id }));
}

async function dataUrl(path: string, type: string): Promise<string> {
  const bytes = await readFile(join(PUBLIC, path));
  return `data:${type};base64,${bytes.toString("base64")}`;
}

/** The image people see when they share a theme's link: the theme's name and its blog page. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const theme = findTheme(id);
  if (!theme) {
    return new Response(null, { status: 404 });
  }
  const [shot, mark] = await Promise.all([
    dataUrl(`shots/${id}/blog-light.jpg`, "image/jpeg"),
    dataUrl("favicon.svg", "image/svg+xml"),
  ]);
  return new ImageResponse(
    <div
      style={{
        background: "#f0ebfb",
        color: "#1c1b1f",
        display: "flex",
        height: "100%",
        padding: "64px 0 0 72px",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          paddingBottom: 64,
          width: 372,
        }}
      >
        <div style={{ alignItems: "center", display: "flex", gap: 14 }}>
          <img alt="" height={44} src={mark} width={44} />
          <span style={{ fontSize: 28 }}>Notra Themes</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span style={{ fontSize: 84, letterSpacing: -3, lineHeight: 1 }}>
            {theme.title}
          </span>
          <span style={{ color: "#5b5666", fontSize: 30, lineHeight: 1.35 }}>
            A free theme for your blog and changelog
          </span>
        </div>
      </div>
      <div
        style={{
          border: "2px solid #d9cdf7",
          display: "flex",
          height: 498,
          marginLeft: 44,
          position: "relative",
          width: 636,
        }}
      >
        <img
          alt=""
          height={494}
          src={shot}
          style={{ objectFit: "cover", objectPosition: "top" }}
          width={632}
        />
      </div>
    </div>,
    { height: 630, width: 1200 }
  );
}
