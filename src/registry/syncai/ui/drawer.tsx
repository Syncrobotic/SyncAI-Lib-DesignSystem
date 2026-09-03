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
        "fixed inset-0 z-50 bg-black/50 backdrop-blur-[6px] data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      {...props}
    />
  );
}

const drawerContentVariants = cva(
  "fixed z-50 flex flex-col gap-6 bg-popover p-6 text-popover-foreground shadow-e2 outline-none duration-300 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 border-b border-input data-[state=closed]:slide-out-to-top-full data-[state=open]:slide-in-from-top-full",
        bottom:
          "inset-x-0 bottom-0 border-t border-input data-[state=closed]:slide-out-to-bottom-full data-[state=open]:slide-in-from-bottom-full",
        left: "inset-y-0 left-0 border-r border-input data-[state=closed]:slide-out-to-left-full data-[state=open]:slide-in-from-left-full",
        right:
          "inset-y-0 right-0 border-l border-input data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-right-full",
      },
      size: {
        sm: "",
        default: "",
        lg: "",
      },
    },
    compoundVariants: [
      { side: ["left", "right"], size: "sm", className: "w-[320px] max-w-[85vw]" },
      { side: ["left", "right"], size: "default", className: "w-[400px] max-w-[85vw]" },
      { side: ["left", "right"], size: "lg", className: "w-[560px] max-w-[90vw]" },
      { side: ["top", "bottom"], size: "sm", className: "h-[240px] max-h-[85vh]" },
      { side: ["top", "bottom"], size: "default", className: "h-[320px] max-h-[85vh]" },
      { side: ["top", "bottom"], size: "lg", className: "h-[440px] max-h-[90vh]" },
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
        {showClose ? (
          <DialogPrimitive.Close
            data-slot="drawer-close-button"
            className="absolute top-5 right-5 rounded-xs opacity-70 outline-none transition-opacity hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none [&_svg]:size-3.5"
          >
            <X aria-hidden="true" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DrawerPortal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="drawer-header" className={cn("flex flex-col gap-2 pr-6 text-left", className)} {...props} />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex items-center justify-end gap-4 border-t border-border pt-6", className)}
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-sans text-base font-normal text-foreground", className)}
      {...props}
    />
  );
}

function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="drawer-description"
      className={cn("font-sans text-base leading-relaxed text-muted-foreground", className)}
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
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  drawerContentVariants,
};
