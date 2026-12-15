"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Drawer — a screen-edge sliding surface for secondary tasks, details, or
 * expanded forms that are strongly tied to the current page context. Follows
 * the Figma "Drawer" spec (node 451:7766): unlike a Dialog/Modal, a Drawer
 * doesn't fully block the user's view/focus, but affords much more physical
 * space to complete a complex sub-task without leaving the page.
 *
 * Built on Radix `Dialog` (unified `radix-ui` package) for focus trapping,
 * scroll locking, and portal rendering — same primitive Dialog uses, just
 * anchored to a screen edge (`side`) instead of centered, and sized along
 * the axis perpendicular to that edge (`size`). Colors come from the shared
 * --popover/--popover-foreground/--input tokens, so DrawerContent
 * automatically follows the docs' forced `.light`/`.dark` scoping without
 * any `dark:` variants — as long as it stays inside that scope (Radix
 * portals to `document.body` by default; pass `container` to keep content
 * inside a themed ancestor when needed).
 * ------------------------------------------------------------------------- */

function Drawer({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="drawer" {...props} />;
}

function DrawerTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-(--scrim) backdrop-blur-[6px] data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      {...props}
    />
  );
}

const drawerContentVariants = cva(
  // 24 of padding all round, and the header and footer heights the sheet
  // publishes for its own parts: 72/80 down an edge (355:1726), 60/60 across
  // one (355:2111), where the header also loses its rule. Only the corners
  // that face the page are rounded — the two against the screen edge are not.
  "group/drawer fixed z-50 flex flex-col bg-(--drw-surface) p-6 text-foreground shadow-[var(--drw-shadow)] outline-none duration-300 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 rounded-b-xl [--drw-head-h:60px] [--drw-head-rule:0px] [--drw-foot-h:60px] data-[state=closed]:slide-out-to-top-full data-[state=open]:slide-in-from-top-full",
        bottom:
          "inset-x-0 bottom-0 rounded-t-xl [--drw-head-h:60px] [--drw-head-rule:0px] [--drw-foot-h:60px] data-[state=closed]:slide-out-to-bottom-full data-[state=open]:slide-in-from-bottom-full",
        left: "inset-y-0 left-0 rounded-r-xl [--drw-head-h:72px] [--drw-head-rule:1px] [--drw-foot-h:80px] data-[state=closed]:slide-out-to-left-full data-[state=open]:slide-in-from-left-full",
        right:
          "inset-y-0 right-0 rounded-l-xl [--drw-head-h:72px] [--drw-head-rule:1px] [--drw-foot-h:80px] data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-right-full",
      },
      size: {
        sm: "",
        default: "",
        lg: "",
      },
    },
    compoundVariants: [
      // 355:1769 / 355:1784 / 355:1799 — 320, 480, 640 down an edge.
      { side: ["left", "right"], size: "sm", className: "w-[320px] max-w-[85vw]" },
      { side: ["left", "right"], size: "default", className: "w-[480px] max-w-[85vw]" },
      { side: ["left", "right"], size: "lg", className: "w-[640px] max-w-[90vw]" },
      // 355:2110 gives the horizontal drawer 305; the other two keep its
      // proportions, since the file only draws the middle one.
      { side: ["top", "bottom"], size: "sm", className: "h-[240px] max-h-[85vh]" },
      { side: ["top", "bottom"], size: "default", className: "h-[305px] max-h-[85vh]" },
      { side: ["top", "bottom"], size: "lg", className: "h-[420px] max-h-[90vh]" },
    ],
    defaultVariants: { side: "right", size: "default" },
  },
);

export interface DrawerContentProps
  extends React.ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof drawerContentVariants> {
  container?: HTMLElement | null;
  showClose?: boolean;
  overlayClassName?: string;
}

function DrawerContent({
  className,
  overlayClassName,
  children,
  container,
  showClose = true,
  side = "right",
  size = "default",
  ...props
}: DrawerContentProps) {
  return (
    <DrawerPortal container={container}>
      <DrawerOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        data-slot="drawer-content"
        data-side={side}
        data-size={size}
        className={cn(drawerContentVariants({ side, size }), className)}
        {...props}
      >
        {children}
        {showClose ? <DrawerCloseButton /> : null}
      </DialogPrimitive.Content>
    </DrawerPortal>
  );
}

/** 1070:553 — the 20px dismiss sits in the header row, aligned with the title. */
function DrawerCloseButton({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return (
    <DialogPrimitive.Close
      data-slot="drawer-close-button"
      className={cn(
        "absolute top-6 right-6 flex h-[var(--drw-head-h)] cursor-pointer items-center rounded-xs text-(--drw-title) opacity-70 outline-none",
        "transition-opacity not-disabled:hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed [&_svg]:size-5",
        className,
      )}
      {...props}
    >
      <X aria-hidden="true" />
      <span className="sr-only">Close</span>
    </DialogPrimitive.Close>
  );
}

/** 355:1726 — the title row: one line, its own height, a rule under it on the
 *  sides that have one. */
function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex h-[var(--drw-head-h,72px)] shrink-0 items-center pr-8 text-left",
        "border-b-[length:var(--drw-head-rule,1px)] border-(--drw-divider)",
        className,
      )}
      {...props}
    />
  );
}

/** Everything between the two rules, scrolling when there is more of it than
 *  the sheet is tall (355:1730). */
function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn(
        // 16 between fields (355:1730), and the scroller reaches 8 past the
        // sheet's padding on each side so a focused field's ring is not
        // clipped by it — overflow-y also clips x.
        "-mx-2 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-6",
        className,
      )}
      {...props}
    />
  );
}

/**
 * 355:1736 — the footer is the sheet's own height, ruled off, and its two
 * buttons share the width. Across an edge (355:2121) there is less of it and
 * the pair sits in the middle at a fixed width instead.
 */
function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex h-[var(--drw-foot-h,80px)] shrink-0 items-center gap-4 border-t border-(--drw-divider)",
        "[&>*]:flex-1",
        "group-data-[side=top]/drawer:justify-center group-data-[side=bottom]/drawer:justify-center",
        "group-data-[side=top]/drawer:[&>*]:w-[120px] group-data-[side=bottom]/drawer:[&>*]:w-[120px]",
        "group-data-[side=top]/drawer:[&>*]:flex-none group-data-[side=bottom]/drawer:[&>*]:flex-none",
        className,
      )}
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-sans text-[18px] font-medium text-(--drw-title)", className)}
      {...props}
    />
  );
}

function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="drawer-description"
      className={cn("font-sans text-[16px]/[24px] text-(--drw-body)", className)}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerClose,
  DrawerTrigger,
  DrawerContent,
  DrawerCloseButton,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  drawerContentVariants,
};
