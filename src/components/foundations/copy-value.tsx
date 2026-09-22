"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check, Copy } from "lucide-react";
import { Toast, ToastProvider, ToastViewport } from "@/registry/syncai/ui/toast";
import { cn } from "@/lib/utils";

/**
 * The copy affordance the Foundations pages hang off every value.
 *
 * The confirmation used to be a 16px glyph quietly swapping from copy to check
 * — easy to miss on a page with two dozen of them, and easy to doubt ("did
 * that work?"). Now the button says it twice: the glyph turns success green in
 * place, and the system's Toast raises a one-line chip at the bottom of the
 * screen naming the value that was copied.
 *
 * The chip is the Toast component's `simple` variant, the same one the pattern
 * pages use for "一句話就講完的事", and it is raised in its own provider — a
 * portal that only exists while the chip is up, so the docs pages need no
 * toast host mounted in their layout.
 */
/* 一次只留一張貼片：頁面上有二十幾顆複製鍵，兩秒內連按兩顆會疊出兩個
   bottom-center 的 viewport，兩張貼片互相蓋住。誰最後被按，誰就是主人，
   前一個自己收起來。 */
const owners = new Set<() => void>();
let owner: symbol | null = null;

function claim(next: symbol) {
  owner = next;
  owners.forEach((notify) => notify());
}

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function CopyValue({
  value,
  className,
  label,
}: {
  value: string;
  className?: string;
  label?: string;
}) {
  const isClient = useIsClient();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const self = useRef(Symbol("copy"));

  useEffect(() => {
    const notify = () => {
      if (owner !== self.current) setCopied(false);
    };
    owners.add(notify);
    return () => {
      owners.delete(notify);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(value).catch(() => {});
          claim(self.current);
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(false), 2400);
        }}
        aria-label={label ?? `Copy ${value}`}
        className={cn(
          "inline-flex shrink-0 items-center justify-center transition-[color,opacity] hover:opacity-70",
          className,
          // Last, so it outranks the muted grey each caller passes in.
          copied && "text-(--semantic-success) opacity-100",
        )}
      >
        {copied ? <Check className="size-full" aria-hidden="true" /> : <Copy className="size-full" aria-hidden="true" />}
      </button>

      {isClient && copied
        ? createPortal(
            <ToastProvider duration={2400} swipeDirection="down">
              <Toast
                variant="simple"
                className="gap-2"
                onOpenChange={(open) => {
                  if (!open) setCopied(false);
                }}
              >
                {/* 勾勾在文字前面，跟著貼片自己的字色走：深色貼片上是白的，
                    暗色模式下貼片翻成白底時它也會跟著變深。 */}
                <Check className="size-5 shrink-0 text-(--toast-simple-fg)" aria-hidden="true" />
                已複製 {value}
              </Toast>
              <ToastViewport position="bottom-center" />
            </ToastProvider>,
            document.body,
          )
        : null}
    </>
  );
}
