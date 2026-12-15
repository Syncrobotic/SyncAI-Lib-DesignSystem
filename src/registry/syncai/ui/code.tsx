import * as React from "react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Code — component set 2640:127.
//
// A code value or ID inside running text: monospace on a muted tile, radius 4,
// 4 each side. It takes the size of the sentence around it (13 in a 14 line, so
// 0.93em) instead of a fixed size. No built-in copy — put a copy button beside
// values people need to copy.
//
// The file sets it in Roboto Mono; the site loads no monospace face, so this
// falls back to the platform's (SF Mono, Menlo, Consolas…).

function Code({ className, ...props }: React.ComponentProps<"code">) {
  return (
    <code
      data-slot="code"
      className={cn(
        "rounded-xs bg-(--fill-muted) px-1 font-mono text-[0.93em] text-(--text-primary) [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    />
  );
}

export { Code };
