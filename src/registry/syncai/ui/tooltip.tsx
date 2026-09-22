"use client";

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Tooltip — the system's hover/focus micro-explainer. Follows the Figma
 * "Tooltip" spec (node 175:5978): when a user's pointer hovers or keyboard
 * focus lands on a specific element, a small text bubble appears to give
 * immediate supplementary context — typically to explain an icon's hidden
 * function, reveal a truncated/ellipsized string, or spell out a
 * non-obvious data label — without occupying or disturbing existing layout
 * space, making it the lowest-cost assistive-navigation affordance available.
 *
 * The surface deliberately *inverts* against the ambient theme (dark chip in
 * light mode, light chip in dark mode) via the shared --tooltip-bg/
 * --tooltip-fg/--tooltip-border tokens, so TooltipContent automatically
 * follows the docs' forced `.light`/`.dark` scoping without any `dark:`
 * variants — as long as it stays inside that scope (Radix portals to
 * `document.body` by default; pass `container` to keep content inside a
 * themed ancestor when needed).
 *
 * Built on Radix `Tooltip` (unified `radix-ui` package) for hover/focus
 * delay handling, dismiss-on-escape, and portal rendering. `Tooltip` wraps
 * itself in its own `TooltipProvider`, so it works standalone — nest an
 * outer `TooltipProvider` only when several tooltips need to share one
 * `delayDuration`/`skipDelayDuration` (e.g. a toolbar of icon buttons).
 * ------------------------------------------------------------------------- */

function TooltipProvider({
  delayDuration = 300,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />;
}

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipProvider>
  );
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipPortal({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Portal>) {
  return <TooltipPrimitive.Portal data-slot="tooltip-portal" {...props} />;
}

export interface TooltipContentProps extends React.ComponentProps<typeof TooltipPrimitive.Content> {
  /** Portal mount node for the tooltip surface (defaults to `document.body`). */
  container?: HTMLElement | null;
  /** Renders a small triangle pointing back at the trigger. */
  showArrow?: boolean;
}

function TooltipContent({
  className,
  align = "center",
  side = "top",
  // 175:6086 keeps the chip 8 from its trigger and lets the arrow live in that
  // gap. Radix adds the arrow's own 6 to whatever offset it is given, so an
  // arrowed chip asks for 2.
  sideOffset,
  container,
  showArrow = false,
  children,
  ...props
}: TooltipContentProps) {
  const offset = sideOffset ?? (showArrow ? 2 : 8);
  return (
    <TooltipPortal container={container}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        align={align}
        side={side}
        sideOffset={offset}
        className={cn(
          "z-50 w-fit max-w-[280px] origin-(--radix-tooltip-content-transform-origin) rounded-[8px] border border-(--tooltip-border) bg-(--tooltip-bg) px-[25px] py-[13px] font-sans text-xs leading-5 text-balance text-(--tooltip-fg) shadow-e2 backdrop-blur-[12px] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className,
        )}
        {...props}
      >
        {children}
        {showArrow ? (
          <TooltipPrimitive.Arrow data-slot="tooltip-arrow" className="fill-(--tooltip-arrow)" width={12} height={6} />
        ) : null}
      </TooltipPrimitive.Content>
    </TooltipPortal>
  );
}

export { Tooltip, TooltipProvider, TooltipTrigger, TooltipPortal, TooltipContent };
