"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { track } from "@/utils/analytics";

/** Counts a page view on load and when a theme's dialog opens or closes. */
export function PageViews() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) {
      track({ name: "page_viewed" });
    }
  }, [pathname]);
  return null;
}
