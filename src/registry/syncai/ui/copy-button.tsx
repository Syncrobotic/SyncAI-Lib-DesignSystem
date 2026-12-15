"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Check, CircleAlert, Copy } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/syncai/ui/button";
import { Toast, ToastProvider, ToastViewport } from "@/registry/syncai/ui/toast";

// SyncAI Component Library › Copy Button — component set 2673:217.
//
// Copies a value and says how it went twice: the button swaps its own icon and
// word, and a simple Toast at the bottom says it again, for when the eye is
// already on the paste target. Both hold for 1.5 s, then go back to idle. The
// toast is also what screen readers hear.
// The surface is Button / Secondary / Small, hugging whichever word it shows.
// Failed paints in the critical ramp; `!` because the secondary
// variant's hover rules outrank a plain data-attribute class, and the cursor is
// on the button when it fails.

export type CopyState = "idle" | "copied" | "failed";

/** Copies `value` and reports idle → copied | failed → idle after 1.5 s. */
export function useCopy(value: string) {
  const [state, setState] = React.useState<CopyState>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const copy = React.useCallback(async () => {
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1500);
    return next;
  }, [value]);
  return { state, copy };
}

const ICON = { idle: Copy, copied: Check, failed: CircleAlert } as const;

export interface CopyButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  "variant" | "size" | "onClick" | "children" | "asChild" | "loading"
> {
  /** 要複製的文字。 */
  value: string;
  /** 只顯示圖示。這時一定要給 aria-label，說出複製的是什麼（例如「Copy reference」）。 */
  iconOnly?: boolean;
  /** 三種狀態的文字，預設 Copy／Copied／Not copied。 */
  labels?: Partial<Record<CopyState, string>>;
  /** 複製之後呼叫，帶結果：copied 或 failed。 */
  onCopied?: (result: Exclude<CopyState, "idle">) => void;
}

function CopyButton({ value, iconOnly = false, labels, onCopied, className, ...props }: CopyButtonProps) {
  const { state, copy } = useCopy(value);
  const words: Record<CopyState, string> = {
    idle: "Copy",
    copied: "Copied",
    failed: "Not copied",
    ...labels,
  };
  const Icon = ICON[state];

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        data-slot="copy-button"
        data-state={state}
        onClick={async () => {
          // not `onCopied?.(await copy())`: optional chaining would skip the copy too
          const result = await copy();
          onCopied?.(result as Exclude<CopyState, "idle">);
        }}
        className={cn(
          "data-[state=failed]:border-(--status-critical-border)! data-[state=failed]:bg-(--status-critical-tint)! data-[state=failed]:text-(--semantic-error)!",
          iconOnly && "size-8 px-0 has-[>svg]:px-0",
          className,
        )}
        {...props}
      >
        <Icon aria-hidden />
        {iconOnly ? null : words[state]}
      </Button>
      {state === "idle"
        ? null
        : // shortcut: two buttons pressed within 1.5 s raise two stacked toasts; share one provider if that matters.
          createPortal(
            <ToastProvider duration={1500} swipeDirection="down">
              <Toast variant="simple" className="gap-2">
                <Icon className="size-5 shrink-0" aria-hidden />
                {words[state]}
              </Toast>
              <ToastViewport position="bottom-center" />
            </ToastProvider>,
            document.body,
          )}
    </>
  );
}

export { CopyButton };
