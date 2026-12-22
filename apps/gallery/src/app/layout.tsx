import "@/styles/globals.css";
import { NotraAnalytics } from "@usenotra/sdk/react";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { NOTRA_WEB_KEY, SITE_URL } from "@/constants/site";
import { MODE_SCRIPT } from "@/utils/mode-script";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml", sizes: "120x120" },
    ],
    apple: { url: "/apple-icon.png", type: "image/png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#131316" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <link
          as="font"
          crossOrigin="anonymous"
          href="/fonts/satoshi-variable.woff2"
          rel="preload"
          type="font/woff2"
        />
      </head>
      <body className="relative">
        <a
          className="focus:bg-background sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:px-3 focus:py-2"
          href="#main"
        >
          Skip to content
        </a>
        <SiteNav />
        {children}
        <SiteFooter />
        {NOTRA_WEB_KEY ? <NotraAnalytics webKey={NOTRA_WEB_KEY} /> : null}
      </body>
    </html>
  );
}
