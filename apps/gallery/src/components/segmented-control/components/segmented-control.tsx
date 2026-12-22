"use client";

import { cn } from "cn";
import { domMax, LazyMotion, m, MotionConfig } from "motion/react";
import { useId } from "react";

import {
  SEGMENTED_CONTROL_ACTIVE_CLASS_NAME,
  SEGMENTED_CONTROL_INACTIVE_CLASS_NAME,
  SEGMENTED_CONTROL_OPTION_CLASS_NAME,
  SEGMENTED_CONTROL_THUMB_CLASS_NAME,
  SEGMENTED_CONTROL_TRACK_CLASS_NAME,
  SEGMENTED_CONTROL_TRANSITION,
} from "../constants/segmented-control";
import type { SegmentedControlProps } from "../types/segmented-control";

function SegmentedControl<TValue extends string>({
  options,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  className,
}: SegmentedControlProps<TValue>) {
  const thumbId = useId();

  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion="user">
        <div
          aria-label={ariaLabel}
          className={cn(SEGMENTED_CONTROL_TRACK_CLASS_NAME, className)}
          role="group"
        >
          {options.map((option) => {
            const isActive = option.value === value;

            return (
              <button
                aria-pressed={isActive}
                className={cn(
                  SEGMENTED_CONTROL_OPTION_CLASS_NAME,
                  isActive
                    ? SEGMENTED_CONTROL_ACTIVE_CLASS_NAME
                    : SEGMENTED_CONTROL_INACTIVE_CLASS_NAME
                )}
                key={option.value}
                onClick={() => onValueChange(option.value)}
                type="button"
              >
                {isActive ? (
                  <m.span
                    className={SEGMENTED_CONTROL_THUMB_CLASS_NAME}
                    layoutId={thumbId}
                    transition={SEGMENTED_CONTROL_TRANSITION}
                  />
                ) : null}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

export { SegmentedControl };
