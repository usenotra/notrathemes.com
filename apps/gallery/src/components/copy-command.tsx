"use client";

import { useEffect, useRef, useState } from "react";

import { CheckIcon, CopyIcon } from "@/components/icons";
import { track } from "@/utils/analytics";

const COPIED_MS = 1600;

interface CopyCommandProps {
  command: string;
  /** The theme the command is for. */
  theme: string;
}

export function CopyCommand({ command, theme }: CopyCommandProps) {
  const [copied, setCopied] = useState(false);
  const code = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      // The browser blocked it: select the command, ready for Cmd+C.
      if (code.current) {
        window.getSelection()?.selectAllChildren(code.current);
      }
      return;
    }
    setCopied(true);
    track({ name: "theme_command_copied", theme });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };

  return (
    <div className="command">
      <code ref={code}>{command}</code>
      <button
        aria-label={`Copy ${command}`}
        className="copy-button text-ink-60 hover:bg-wash-hover hover:text-foreground grid size-9 shrink-0 cursor-pointer place-items-center rounded-full"
        data-copied={copied ? "" : undefined}
        onClick={copy}
        type="button"
      >
        <CopyIcon height={15} width={15} />
        <CheckIcon height={16} width={16} />
      </button>
      <span className="sr-only" role="status">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}
