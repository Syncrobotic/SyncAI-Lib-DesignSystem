import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Dialog — the system's short-lived, task-interrupting overlay (aka Modal).
 * Follows the Figma "Modal / Dialog" spec (node 293:4016): a page-topmost
 * container used to force focus onto a specific task, confirmation, or
 * required input, then return the user to their prior context immediately
 * on completion/cancellation.
 *
 * Built on Radix `Dialog` (unified `radix-ui` package) for focus trapping,
 * scroll locking, and portal rendering. Colors come from the shared
 * --popover/--popover-foreground/--border tokens, so DialogContent
 * automatically follows the docs' forced `.light`/`.dark` scoping without
 * any `dark:` variants — as long as it stays inside that scope (Radix
 * portals to `document.body` by default; pass `container` to keep content
 * inside a themed ancestor when needed).
 * ------------------------------------------------------------------------- */

function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-(--scrim) backdrop-blur-[6px] data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The panel itself, without the portal or the overlay — 293:4312: 25 of
 * padding, 16 between blocks, a 16 radius, and glass rather than a flat card.
 *
 * `DialogSurface` renders it on its own, for a page that wants to show a
 * dialog sitting open inside a themed scope, where a portal would escape it.
 * `DialogContent` is the same surface in a Radix Dialog.
 */
const dialogSurfaceVariants = cva(
  // The rhythm between blocks is one number per size, published as --dlg-gap
  // so the header can keep the same beat between its title and description
  // without being told which size it is in.
  "flex w-full flex-col gap-[var(--dlg-gap)] rounded-[var(--dlg-radius)] border border-(--dlg-border) bg-(--dlg-surface) p-6 text-(--dlg-body) shadow-[var(--dlg-box-shadow)] backdrop-blur-[var(--dlg-blur)]",
  {
    variants: {
      size: {
        // The two dialogs the file draws are not the same shell at two widths:
        // the alert (293:4312) is 360, breathing at 16; the form (293:4339) is
        // 600, breathing at 24. Both round to 16 (197:791; the form's old 32
        // was ruled out 2026-12-14). Each size publishes its own rhythm,
        // radius and shadow so the parts inside can follow.
        sm: "max-w-[360px] [--dlg-gap:16px] [--dlg-radius:var(--radius-lg)] [--dlg-box-shadow:var(--dlg-shadow)]",
        default: "max-w-[480px] [--dlg-gap:16px] [--dlg-radius:var(--radius-lg)] [--dlg-box-shadow:var(--dlg-shadow)]",
        lg: "max-w-[600px] [--dlg-gap:24px] [--dlg-radius:var(--radius-lg)] [--dlg-body-leading:26px] [--dlg-box-shadow:var(--dlg-shadow-lg)]",
        // 1691:468 — a tall picker, not a bigger form: header and footer fenced
        // by rules and padded 20, a scrolling body padded 20 sideways only (a
        // toolbar above it brings its own air), so the shell carries no
        // padding or gap. Title 18 semibold over a 12
        // secondary line, 4 apart. Shadow stays depth-4 like every dialog.
        panel: cn(
          "h-[min(720px,calc(100dvh-2rem))] max-w-[800px] gap-0 overflow-hidden p-0",
          "[--dlg-gap:4px] [--dlg-radius:var(--radius-xl)] [--dlg-box-shadow:var(--dlg-shadow-lg)]",
          "[&>[data-slot=dialog-header]]:border-b [&>[data-slot=dialog-header]]:border-(--dlg-divider) [&>[data-slot=dialog-header]]:p-5 [&>[data-slot=dialog-header]]:pr-12",
          "[&_[data-slot=dialog-title]]:font-semibold",
          "[&_[data-slot=dialog-description]]:text-[12px]/[normal] [&_[data-slot=dialog-description]]:text-(--text-secondary)",
          "[&>[data-slot=dialog-body]]:px-5",
          "[&>[data-slot=dialog-footer]]:gap-3 [&>[data-slot=dialog-footer]]:border-t [&>[data-slot=dialog-footer]]:border-(--dlg-divider) [&>[data-slot=dialog-footer]]:p-5",
          "[&>[data-slot=dialog-close-button]]:top-[23px] [&>[data-slot=dialog-close-button]]:right-[23px]",
        ),
      },
    },
    defaultVariants: { size: "default" },
  },
);

const dialogContentVariants = cva(
  "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
  {
    variants: {
      size: {
        sm: "max-w-[360px]",
        default: "max-w-[480px]",
        lg: "max-w-[600px]",
        panel: "max-w-[800px]",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export interface DialogSurfaceProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof dialogSurfaceVariants> {
  /**
   * Wraps the surface in a dialog root of its own, so DialogTitle,
   * DialogDescription and DialogClose work in a surface that is not inside a
   * real dialog — they are Radix parts and throw without that context.
   * `DialogContent` leaves this off: it already has a root, and a second one
   * would swallow the close.
   */
  standalone?: boolean;
}

function DialogSurface({ className, size = "default", standalone = false, children, ...props }: DialogSurfaceProps) {
  const surface = (
    <div
      data-slot="dialog-surface"
      data-size={size}
      className={cn(dialogSurfaceVariants({ size }), className)}
      {...props}
    >
      {children}
    </div>
  );

  // The root renders no DOM of its own, and open/modal={false} means it traps
  // nothing and locks nothing — it is there purely to carry the context.
  return standalone ? (
    <DialogPrimitive.Root open modal={false}>
      {surface}
    </DialogPrimitive.Root>
  ) : (
    surface
  );
}

export interface DialogContentProps
  extends React.ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof dialogContentVariants> {
  container?: HTMLElement | null;
  showClose?: boolean;
  overlayClassName?: string;
}

function DialogContent({
  className,
  overlayClassName,
  children,
  container,
  showClose = true,
  size = "default",
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal container={container}>
      <DialogOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        data-size={size}
        className={cn(dialogContentVariants({ size }), className)}
        {...props}
      >
        <DialogSurface size={size} className="relative max-w-none">
          {children}
          {showClose ? <DialogCloseButton /> : null}
        </DialogSurface>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

/** 293:4343 — the 14px dismiss in the title row, not floating over the corner. */
function DialogCloseButton({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return (
    <DialogPrimitive.Close
      data-slot="dialog-close-button"
      className={cn(
        "absolute top-[25px] right-[25px] cursor-pointer rounded-xs text-(--dlg-body) opacity-70 outline-none",
        "transition-opacity not-disabled:hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed [&_svg]:size-3.5",
        className,
      )}
      {...props}
    >
      <X aria-hidden="true" />
      <span className="sr-only">Close</span>
    </DialogPrimitive.Close>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-[var(--dlg-gap,16px)] pr-8 text-left", className)}
      {...props}
    />
  );
}

export interface DialogFooterProps extends React.ComponentProps<"div"> {
  /**
   * 293:4347 — a form's footer is fenced off by a rule and sits 25 below it;
   * an alert's (293:4319) is neither, just 8 of air under the body. The rule
   * carries the wider gap with it, since the two always travel together.
   */
  divider?: boolean;
}

function DialogFooter({ className, divider = false, ...props }: DialogFooterProps) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex items-center justify-end",
        divider ? "gap-4 border-t border-(--dlg-divider) pt-6" : "gap-2 pt-2",
        className,
      )}
      {...props}
    />
  );
}

/** The part of a dialog that scrolls when its content outgrows it — the body of `size="panel"`. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="dialog-body" className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto", className)} {...props} />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("font-sans text-[18px]/[1.2] font-medium text-(--dlg-title)", className)}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("font-sans text-[16px] leading-[var(--dlg-body-leading,24px)] text-(--dlg-body)", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogSurface,
  DialogCloseButton,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  dialogContentVariants,
  dialogSurfaceVariants,
};
