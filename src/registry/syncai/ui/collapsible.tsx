"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Collapsible — component set 2684:211.
//
// One section that opens and closes on its own — not a set, which is
// Accordion. The trigger row is 40 tall, radius 8, 12 in from each side, its
// chevron turning over when open; hover lays fill/muted under it, focus is the
// grey ring. The content sits 4 below in the secondary text colour, indented to
// line up with the label.

const Collapsible = CollapsiblePrimitive.Root;

function CollapsibleTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Trigger>) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        "group/collapsible flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-3 text-left text-[14px]/5 font-medium text-(--text-primary) outline-none hover:bg-(--fill-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline) disabled:cursor-not-allowed disabled:text-(--text-disabled)",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 truncate">{children}</span>
      <ChevronDown
        aria-hidden
        className="size-5 shrink-0 text-(--text-secondary) transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180 motion-reduce:transition-none"
      />
    </CollapsiblePrimitive.Trigger>
  );
}

function CollapsibleContent({ className, ...props }: React.ComponentProps<typeof CollapsiblePrimitive.Content>) {
  return (
    <CollapsiblePrimitive.Content
      data-slot="collapsible-content"
      className={cn("px-3 pt-1 pb-3 text-[14px]/5 text-(--text-secondary)", className)}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
