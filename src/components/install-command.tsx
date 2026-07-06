"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";

export function InstallCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable — no-op
    }
  };

  return (
    <div className="flex items-center gap-2 rounded-md border bg-card px-2 py-2 shadow-e1">
      <span className="select-none pl-2 font-mono text-sm text-muted-foreground/60">$</span>
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm">
        {command}
      </code>
      <Button
        variant="ghost"
        size="icon"
        aria-label={copied ? "Copied" : "Copy install command"}
        onClick={onCopy}
      >
        {copied ? (
          <Check className="size-4 text-success" aria-hidden="true" />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}
