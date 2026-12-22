import type { ReactNode } from "react";

export interface SegmentedControlOption<TValue extends string> {
  value: TValue;
  label: ReactNode;
}

export interface SegmentedControlProps<TValue extends string> {
  options: readonly SegmentedControlOption<TValue>[];
  value: TValue;
  onValueChange: (value: TValue) => void;
  "aria-label": string;
  className?: string;
}
