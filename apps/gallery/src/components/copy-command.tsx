"use client";

import { useEffect, useRef, useState } from "react";

import { CheckIcon, CopyIcon } from "@/components/icons";

const COPIED_MS = 1600;

export function CopyCommand({ command }: { command: string }) {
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
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };

  return (
    <div className="command">
      <code ref={code}>{command}</code>
      <button
        aria-label={`Copy ${command}`}
        className="copy-button text-ink-60 hover:bg-wash-hover hover:text-foreground grid size-10 shrink-0 cursor-pointer place-items-center rounded-full"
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
