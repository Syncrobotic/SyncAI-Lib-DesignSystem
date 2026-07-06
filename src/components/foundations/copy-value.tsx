"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function CopyValue({
  value,
  className,
  label,
}: {
  value: string;
  className?: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).catch(() => {});
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
      aria-label={label ?? `Copy ${value}`}
      className={cn(
        "inline-flex shrink-0 items-center justify-center transition-opacity hover:opacity-70",
        className,
      )}
    >
      {copied ? <Check className="size-full" aria-hidden="true" /> : <Copy className="size-full" aria-hidden="true" />}
    </button>
  );
}
