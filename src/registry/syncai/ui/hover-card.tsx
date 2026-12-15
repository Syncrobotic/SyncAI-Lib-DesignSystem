"use client";

import * as React from "react";
import { HoverCard as HoverCardPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { menuSurfaceClass } from "@/registry/syncai/ui/menu";

// SyncAI Component Library › Hover Card — component set 2648:179.
//
// A preview that opens when its trigger link is hovered or focused, after
// 500 ms, and closes 300 ms after the pointer or focus leaves, or on Esc. The
// surface is Popover's and Context Menu's — Menu's glass, radius 16 — padded
// 16 with 12 between blocks. A few facts only: name, state, a level, last
// seen. Never a button or any other control inside: it can't be reached
// without a pointer, so nothing in it may be the only way to do something.

function HoverCard({
  openDelay = 500,
  closeDelay = 300,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root openDelay={openDelay} closeDelay={closeDelay} {...props} />;
}

const HoverCardTrigger = HoverCardPrimitive.Trigger;

export interface HoverCardContentProps extends React.ComponentProps<typeof HoverCardPrimitive.Content> {
  /** 浮層要掛在哪個節點底下；預設是 document.body。 */
  container?: HTMLElement | null;
}

function HoverCardContent({ className, sideOffset = 8, container, ...props }: HoverCardContentProps) {
  return (
    <HoverCardPrimitive.Portal container={container}>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        sideOffset={sideOffset}
        className={cn(
          menuSurfaceClass,
          "z-50 w-[280px] gap-3 rounded-lg p-4 font-sans outline-none",
          "origin-(--radix-hover-card-content-transform-origin) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none",
          className,
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  );
}

export { HoverCard, HoverCardTrigger, HoverCardContent };
