export const SEGMENTED_CONTROL_TRACK_CLASS_NAME =
  "flex w-fit items-center gap-0.5 rounded-full bg-[#F2F2F2] p-1 shadow-[inset_0_0_0_1px_#ECECEC] dark:bg-white/5 dark:shadow-[inset_0_0_0_1px_#ffffff1a]";

export const SEGMENTED_CONTROL_OPTION_CLASS_NAME =
  "focus-visible:ring-ring relative flex h-8 pointer-coarse:h-10 cursor-pointer touch-manipulation items-center justify-center rounded-full px-4 max-[22.5rem]:px-1.5 font-sans text-[14px] leading-5 font-medium tracking-[-0.01em] outline-none transition-colors duration-150 focus-visible:ring-3";

export const SEGMENTED_CONTROL_ACTIVE_CLASS_NAME = "text-foreground";

export const SEGMENTED_CONTROL_INACTIVE_CLASS_NAME =
  "text-ink-60 hover:text-foreground";

export const SEGMENTED_CONTROL_THUMB_CLASS_NAME =
  "absolute inset-0 rounded-full bg-white shadow-[0_0_0_1px_#ECECEC,0_1px_2px_#28282814] dark:bg-white/15 dark:shadow-none";

export const SEGMENTED_CONTROL_TRANSITION = {
  type: "spring",
  bounce: 0,
  duration: 0.2,
} as const;
