"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleCheck, CircleX, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { Toast as ToastPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Toast — the system's ambient, non-blocking post-action feedback. Follows
 * the Figma "Toast" spec (node 325:4387): unlike Modal/Dialog, a Toast never
 * interrupts the user's current workflow — it quietly appears at the edge of
 * the screen and auto-dismisses after a set duration (e.g. 3–5s).
 *
 * Built on Radix `Toast` (unified `radix-ui` package) for auto-dismiss
 * timing, swipe-to-dismiss, and screen-reader announcement. Unlike Dialog/
 * Tooltip, Radix's `Toast.Root` portals into whichever DOM node registered
 * itself as the `ToastViewport` (found via ref), *not* `document.body` — so
 * as long as `ToastViewport` lives inside a themed ancestor (e.g. the docs'
 * forced `.light`/`.dark` scope), toasts triggered from within it render
 * correctly-themed with no extra plumbing.
 *
 * Semantic-variant surfaces (success/info/warning/error) share one tinted
 * overlay background across both themes, but title/description foreground
 * flips per theme — a vivid status hue on light surfaces, plain white (title)
 * / 70%-white (description) on dark surfaces — via the --toast-*-fg tokens.
 * The icon reuses the title's color. The icon-less "simple" variant instead
 * uses an always-inverted neutral chip (dark chip in light mode, light chip
 * in dark mode), the same idea as Tooltip's inversion but with its own
 * dedicated --toast-simple-bg/-fg tokens per the Figma spec.
 * ------------------------------------------------------------------------- */

type ToastVariant = "success" | "info" | "warning" | "error" | "simple";

const ToastVariantContext = React.createContext<ToastVariant>("simple");

function ToastProvider({ ...props }: React.ComponentProps<typeof ToastPrimitive.Provider>) {
  return <ToastPrimitive.Provider data-slot="toast-provider" {...props} />;
}

const toastViewportVariants = cva(
  "pointer-events-none fixed z-(--z-index-toast) flex w-full max-w-[380px] flex-col gap-2 p-6 outline-none",
  {
    variants: {
      position: {
        "top-left": "top-0 left-0",
        "top-center": "top-0 left-1/2 -translate-x-1/2",
        "top-right": "top-0 right-0",
        "bottom-left": "bottom-0 left-0",
        "bottom-center": "bottom-0 left-1/2 -translate-x-1/2",
        "bottom-right": "bottom-0 right-0",
      },
    },
    defaultVariants: { position: "bottom-right" },
  },
);

export interface ToastViewportProps
  extends React.ComponentProps<typeof ToastPrimitive.Viewport>,
    VariantProps<typeof toastViewportVariants> {}

function ToastViewport({ className, position = "bottom-right", ...props }: ToastViewportProps) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      data-position={position}
      className={cn(toastViewportVariants({ position }), className)}
      {...props}
    />
  );
}

const toastVariants = cva(
  "pointer-events-auto relative flex w-full items-start gap-2 rounded-lg border border-(--toast-border) p-[17px] font-sans shadow-e2 backdrop-blur-md data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-[transform_200ms_ease-out] data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x) data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=move]:transition-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-80 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full sm:data-[state=open]:slide-in-from-bottom-full",
  {
    variants: {
      variant: {
        success: "bg-(--toast-success-bg)",
        info: "bg-(--toast-info-bg)",
        warning: "bg-(--toast-warning-bg)",
        error: "bg-(--toast-error-bg)",
        simple: "border-transparent bg-(--toast-simple-bg)",
      },
    },
    defaultVariants: { variant: "simple" },
  },
);

export interface ToastProps
  extends React.ComponentProps<typeof ToastPrimitive.Root>,
    VariantProps<typeof toastVariants> {}

function Toast({ className, variant = "simple", children, ...props }: ToastProps) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      data-variant={variant}
      className={cn(toastVariants({ variant }), className)}
      {...props}
    >
      <ToastVariantContext.Provider value={variant ?? "simple"}>{children}</ToastVariantContext.Provider>
    </ToastPrimitive.Root>
  );
}

const statusIcon: Record<Exclude<ToastVariant, "simple">, LucideIcon> = {
  success: CircleCheck,
  info: Info,
  warning: TriangleAlert,
  error: CircleX,
};

const statusIconFg: Record<Exclude<ToastVariant, "simple">, string> = {
  success: "text-(--toast-success-fg)",
  info: "text-(--toast-info-fg)",
  warning: "text-(--toast-warning-fg)",
  error: "text-(--toast-error-fg)",
};

export interface ToastIconProps extends React.ComponentProps<"svg"> {
  variant?: ToastVariant;
}

/** Status glyph matching the Toast's variant color. Renders nothing for the icon-less "simple" variant. */
function ToastIcon({ variant, className, ...props }: ToastIconProps) {
  const ctxVariant = React.useContext(ToastVariantContext);
  const resolved = variant ?? ctxVariant;
  if (resolved === "simple") return null;
  const Icon = statusIcon[resolved];
  return (
    <Icon
      aria-hidden="true"
      data-slot="toast-icon"
      className={cn("size-5 shrink-0", statusIconFg[resolved], className)}
      {...props}
    />
  );
}

const toastTitleVariants = cva("font-sans text-base leading-6 font-normal", {
  variants: {
    variant: {
      success: "text-(--toast-success-fg)",
      info: "text-(--toast-info-fg)",
      warning: "text-(--toast-warning-fg)",
      error: "text-(--toast-error-fg)",
      simple: "text-(--toast-simple-fg)",
    },
  },
  defaultVariants: { variant: "simple" },
});

function ToastTitle({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Title> & VariantProps<typeof toastTitleVariants>) {
  const ctxVariant = React.useContext(ToastVariantContext);
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn(toastTitleVariants({ variant: variant ?? ctxVariant }), className)}
      {...props}
    />
  );
}

const toastDescriptionVariants = cva("font-sans text-base leading-6 font-normal", {
  variants: {
    variant: {
      success: "text-(--toast-description-fg)",
      info: "text-(--toast-description-fg)",
      warning: "text-(--toast-description-fg)",
      error: "text-(--toast-description-fg)",
      simple: "text-(--toast-simple-fg)",
    },
  },
  defaultVariants: { variant: "simple" },
});

function ToastDescription({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Description> & VariantProps<typeof toastDescriptionVariants>) {
  const ctxVariant = React.useContext(ToastVariantContext);
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn(toastDescriptionVariants({ variant: variant ?? ctxVariant }), className)}
      {...props}
    />
  );
}

function ToastBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="toast-body" className={cn("flex flex-1 flex-col gap-0.5", className)} {...props} />;
}

function ToastAction({ className, ...props }: React.ComponentProps<typeof ToastPrimitive.Action>) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-(--toast-border) bg-transparent px-3 font-sans text-xs font-bold tracking-[1.1px] uppercase outline-none transition-colors hover:bg-black/5 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function ToastClose({ className, ...props }: React.ComponentProps<typeof ToastPrimitive.Close>) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      className={cn(
        "shrink-0 rounded-xs opacity-70 outline-none transition-opacity hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none [&_svg]:size-3.5",
        className,
      )}
      {...props}
    >
      <X aria-hidden="true" />
      <span className="sr-only">Close</span>
    </ToastPrimitive.Close>
  );
}

/* -----------------------------------------------------------------------
 * useToastQueue — a small, local (non-global) imperative toast queue for
 * driving a real `<Toast>`/`<ToastViewport>` pair from a "trigger" button.
 * Deliberately not a module-level singleton store: each call owns its own
 * state, so multiple independent demos (e.g. a light-panel example and a
 * dark-panel example) can each keep their own queue without cross-talk.
 * -------------------------------------------------------------------- */

export interface ToastQueueItem {
  id: number;
  variant: ToastVariant;
  title?: React.ReactNode;
  description?: React.ReactNode;
  duration?: number;
}

export function useToastQueue() {
  const [toasts, setToasts] = React.useState<ToastQueueItem[]>([]);
  const nextId = React.useRef(0);

  const dismiss = React.useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = React.useCallback((toast: Omit<ToastQueueItem, "id">) => {
    const id = nextId.current++;
    setToasts((prev) => [...prev, { id, ...toast }]);
    return id;
  }, []);

  return { toasts, show, dismiss };
}

export {
  Toast,
  ToastProvider,
  ToastViewport,
  ToastIcon,
  ToastTitle,
  ToastDescription,
  ToastBody,
  ToastAction,
  ToastClose,
  toastVariants,
  toastViewportVariants,
};
export type { ToastVariant };
