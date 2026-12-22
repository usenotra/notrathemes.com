import { cn } from "cn";
import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "cta cta-primary",
  flat: "cta cta-primary cta-flat",
  light: "cta cta-light",
  ghost:
    "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[15px] font-medium text-ink-75 transition-colors hover:bg-wash-hover hover:text-foreground",
} as const;

interface ButtonStyle {
  variant?: keyof typeof VARIANTS;
  size?: "default" | "lg";
}

/** usenotra.com's pill calls to action: primary (violet) first, then light. */
export function buttonClass({
  variant = "primary",
  size = "default",
}: ButtonStyle = {}) {
  return cn(VARIANTS[variant], size === "lg" && "cta-lg");
}

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...props
}: ComponentProps<"a"> & ButtonStyle) {
  return (
    <a className={cn(buttonClass({ variant, size }), className)} {...props}>
      {children}
    </a>
  );
}
