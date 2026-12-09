"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Toast as ToastPrimitive } from "radix-ui";

import {
  Alert,
  AlertActions,
  AlertBody,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
  type AlertVariant,
} from "@/registry/syncai/ui/alert";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Toast — the system's ambient, non-blocking post-action feedback (website
 * 325:4387). It never interrupts what the user is doing: it appears at an edge
 * of the window and takes itself away again after a few seconds.
 *
 * The file draws two kinds. 998:12021 and its siblings are the semantic card —
 * a 40 tile with a 30 glyph, a 14 bold title over a 12/24 message, a 16
 * dismiss, tinted glass on a hairline — which is the same card 998:12156 gives
 * Inline Alert, down to the node family. So it is the same component here:
 * Radix's Root, Title, Description and Close hand over to Alert's parts with
 * `asChild`, and the two cannot drift. 325:4596 is the other kind: a plain
 * inverted chip carrying one line and nothing else.
 *
 * Built on Radix `Toast` for the timing, the swipe and the announcement.
 * Unlike Dialog, a Root portals into whichever node registered itself as the
 * Viewport rather than into the body, so a viewport placed inside a themed
 * scope gives its toasts that scope for free — and one placed on the body
 * takes the scope each toast carries itself.
 * ------------------------------------------------------------------------- */

type ToastVariant = AlertVariant | "simple";

const ToastVariantContext = React.createContext<ToastVariant>("simple");

function ToastProvider({ ...props }: React.ComponentProps<typeof ToastPrimitive.Provider>) {
  return <ToastPrimitive.Provider data-slot="toast-provider" {...props} />;
}

/** Six places a toast can live, from 02 Simple (325:4587). The viewport also
 *  tells its toasts which edge they arrive from. */
const toastViewportVariants = cva(
  "group/toast-viewport pointer-events-none fixed z-(--z-index-toast) flex w-full max-w-[380px] flex-col gap-2 p-6 outline-none",
  {
    variants: {
      position: {
        // The column is 380 wide but a toast is narrower, so it has to sit
        // against the edge its viewport does — left in a 380 box on the right
        // of the window is not the right of the window.
        // The edge a toast measures from is the app's, not the window's: a
        // product that keeps a header pinned wants its toasts under it rather
        // than on it. --toast-inset-top / -bottom default to 0, and the app
        // sets them to whatever chrome it pins.
        "top-left": "top-[var(--toast-inset-top,0px)] left-0 items-start",
        "top-center": "top-[var(--toast-inset-top,0px)] left-1/2 -translate-x-1/2 items-center",
        "top-right": "top-[var(--toast-inset-top,0px)] right-0 items-end",
        "bottom-left": "bottom-[var(--toast-inset-bottom,0px)] left-0 flex-col-reverse items-start",
        "bottom-center":
          "bottom-[var(--toast-inset-bottom,0px)] left-1/2 -translate-x-1/2 flex-col-reverse items-center",
        "bottom-right": "bottom-[var(--toast-inset-bottom,0px)] right-0 flex-col-reverse items-end",
      },
    },
    defaultVariants: { position: "bottom-right" },
  },
);

export type ToastPosition = NonNullable<VariantProps<typeof toastViewportVariants>["position"]>;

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

/** Arriving and leaving: from the edge the viewport sits on, never across the
 *  middle of the window. */
const motionClass = cn(
  "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-300 data-[state=open]:[animation-timing-function:var(--easing-decelerate)]",
  "data-[state=closed]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:duration-200 data-[state=closed]:[animation-timing-function:var(--easing-accelerate)]",
  "group-data-[position^=top]/toast-viewport:data-[state=open]:slide-in-from-top-4",
  "group-data-[position^=bottom]/toast-viewport:data-[state=open]:slide-in-from-bottom-4",
  "group-data-[position^=top]/toast-viewport:data-[state=closed]:slide-out-to-top-4",
  "group-data-[position^=bottom]/toast-viewport:data-[state=closed]:slide-out-to-bottom-4",
  "data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-[transform_200ms_ease-out]",
  "data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x) data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=move]:transition-none",
  "motion-reduce:animate-none",
);

/**
 * 325:4596 — one line on an inverted chip: dark on light, light on dark.
 *
 * 上下內距是檔案 17 的一半：一行字的貼片不需要 58 的高度，橫向維持 17 讓兩端
 * 的留白照舊。
 */
const simpleClass =
  "pointer-events-auto flex w-fit max-w-full items-center rounded-sm border border-(--toast-border) bg-(--toast-simple-bg) px-4 py-2 font-sans text-[16px]/[24px] text-(--toast-simple-fg) shadow-[0_1px_2px_0_rgba(0,0,0,0.08)]";

export interface ToastProps extends React.ComponentProps<typeof ToastPrimitive.Root> {
  variant?: ToastVariant;
}

function Toast({ className, variant = "simple", children, ...props }: ToastProps) {
  const body =
    variant === "simple" ? (
      <ToastPrimitive.Root
        data-slot="toast"
        data-variant="simple"
        className={cn(simpleClass, motionClass, className)}
        {...props}
      >
        {children}
      </ToastPrimitive.Root>
    ) : (
      // The card is Alert's, so a semantic toast and a semantic alert are the
      // same object wherever they are raised.
      <ToastPrimitive.Root asChild data-slot="toast" data-variant={variant} {...props}>
        <Alert variant={variant} className={cn("pointer-events-auto w-[300px]", motionClass, className)}>
          {children}
        </Alert>
      </ToastPrimitive.Root>
    );

  return <ToastVariantContext.Provider value={variant}>{body}</ToastVariantContext.Provider>;
}

/** The status glyph on its tile. Nothing for the chip, which has none. */
function ToastIcon({ className, ...props }: React.ComponentProps<typeof AlertIcon>) {
  const variant = React.useContext(ToastVariantContext);
  if (variant === "simple") return null;
  return <AlertIcon className={className} {...props} />;
}

function ToastMain({ className, ...props }: React.ComponentProps<"div">) {
  return <AlertMain data-slot="toast-main" className={className} {...props} />;
}

function ToastBody({ className, ...props }: React.ComponentProps<"div">) {
  return <AlertBody data-slot="toast-body" className={className} {...props} />;
}

function ToastTitle({ className, ...props }: React.ComponentProps<typeof ToastPrimitive.Title>) {
  return (
    <ToastPrimitive.Title asChild data-slot="toast-title">
      <AlertTitle className={className} {...props} />
    </ToastPrimitive.Title>
  );
}

function ToastDescription({ className, ...props }: React.ComponentProps<typeof ToastPrimitive.Description>) {
  const variant = React.useContext(ToastVariantContext);
  if (variant === "simple") {
    return (
      <ToastPrimitive.Description data-slot="toast-description" className={cn("min-w-0", className)} {...props} />
    );
  }
  return (
    <ToastPrimitive.Description asChild data-slot="toast-description">
      <AlertDescription className={className} {...props} />
    </ToastPrimitive.Description>
  );
}

/**
 * 一列按鈕，放在訊息下面。
 *
 * 借 Alert 的那一列，跟 ToastMain / ToastBody / ToastTitle 借卡片的其他零件是
 * 同一個理由：同一張卡片在 Alert 與 Toast 上必須長得一樣，而不是各畫一次。
 *
 * 放在 ToastBody 裡、描述的下面 —— 不是放在卡片的最外層。最外層那一格是留給
 * 右上角那顆關閉用的，按鈕擠進去會跟它排在同一條水平線上。
 */
function ToastActions({ className, ...props }: React.ComponentProps<"div">) {
  return <AlertActions data-slot="toast-actions" className={className} {...props} />;
}

/* 按鈕本身的尺寸與字級；三種強弱共用。 */
const actionBase =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-md px-3 font-sans text-xs font-bold tracking-[1.1px] outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 unavailable:cursor-not-allowed unavailable:text-(--text-disabled)";

/**
 * 實心那一階的底色。跟 Alert 的 solid tone 用同一組 token、同一組配對，所以
 * 「實心的成功」在 Alert 與 Toast 上是同一個綠，不是兩個。
 */
const solidTone: Record<ToastVariant, string> = {
  info: "bg-(--semantic-info-fill) text-(--on-info)",
  success: "bg-(--semantic-success-fill) text-(--on-success)",
  warning: "bg-(--semantic-warning-fill) text-(--on-warning)",
  error: "bg-(--semantic-error-fill) text-(--on-error)",
  neutral: "bg-(--neutral-700) text-white",
  // 反色貼片上再反一次：貼片是深底白字，按鈕就是白底深字。
  simple: "bg-(--toast-simple-fg) text-(--toast-simple-bg)",
};

/** 描邊與純文字這兩階都吃 currentColor，所以六種變體不必各寫一次，也不會在
 *  深色下算錯 —— 文字顏色是卡片給的，按鈕只是跟著它走。 */
const quietTone = {
  outline: "border border-current/30 bg-transparent hover:bg-current/10",
  ghost: "bg-transparent hover:bg-current/10",
} as const;

export interface ToastActionProps extends React.ComponentProps<typeof ToastPrimitive.Action> {
  /** 這顆按鈕有多重。一顆按鈕時用 `outline` 就夠；兩顆的時候把要被按的那顆給
   *  `solid`，另一顆留 `ghost`，讓眼睛一眼知道該按哪一顆。 */
  tone?: "solid" | "outline" | "ghost";
}

function ToastAction({ className, tone = "outline", ...props }: ToastActionProps) {
  const variant = React.useContext(ToastVariantContext);
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      data-tone={tone}
      className={cn(actionBase, tone === "solid" ? solidTone[variant] : quietTone[tone], className)}
      {...props}
    />
  );
}

/**
 * 兩顆按鈕時的那一顆「不要」。
 *
 * 它是 Radix 的 Close 而不是第二顆 Action —— 兩者對輔助科技不是同一件事：
 * Action 是「做一件事」，要帶 altText 讓讀螢幕的人知道做什麼；關掉貼片則是
 * Close。拿 Action 來當取消，螢幕閱讀器會把「略過」念成一個待辦動作。
 *
 * 預設是最輕的那一階，因為它永遠是兩顆裡比較不重要的那顆。
 */
function ToastDismiss({ className, ...props }: React.ComponentProps<typeof ToastPrimitive.Close>) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-dismiss"
      className={cn(actionBase, quietTone.ghost, className)}
      {...props}
    />
  );
}

function ToastClose({ className, ...props }: React.ComponentProps<typeof ToastPrimitive.Close>) {
  return (
    <ToastPrimitive.Close asChild data-slot="toast-close">
      <AlertClose className={className} {...props} />
    </ToastPrimitive.Close>
  );
}

/* -----------------------------------------------------------------------
 * useToastQueue — a small, local (non-global) imperative queue for driving a
 * real Toast/Viewport pair from a trigger. Deliberately not a module-level
 * singleton: each call owns its own state, so independent demos keep their
 * own queues without cross-talk.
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
  ToastMain,
  ToastTitle,
  ToastDescription,
  ToastBody,
  ToastActions,
  ToastAction,
  ToastDismiss,
  ToastClose,
  toastViewportVariants,
};
export type { ToastVariant };
