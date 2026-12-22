import { cn } from "cn";
import Image from "next/image";

/** The Notra feather. On dark surfaces it sits on its cream tile, as on usenotra.com. */
export function NotraMark({ className }: { className?: string }) {
  return (
    <>
      <Image
        alt=""
        unoptimized
        className={cn("size-7 dark:hidden", className)}
        height={28}
        src="/brand/notra-mark.svg"
        width={28}
      />
      <Image
        alt=""
        unoptimized
        className={cn("hidden size-7 dark:block", className)}
        height={28}
        src="/brand/notra-mark-tile.svg"
        width={28}
      />
    </>
  );
}
