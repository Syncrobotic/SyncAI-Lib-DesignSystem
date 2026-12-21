"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Reveal 2872:557, Animated Height 2872:558. Built in
// code first and drawn into the library afterwards.
//
// A part of the page that folds open and shut instead of appearing at full
// height, so nothing below it jumps: an error under a field, the list under a
// choice. It rides a grid row going 0fr to 1fr, the trick Sidebar's nested
// rows use, because `height: auto` cannot be transitioned. Spacing above the
// part goes inside children (`pt-2`), so a shut part takes no space at all.
//
// Not for overlays (Dialog, Popover, Toast); a region behind its own trigger
// is Collapsible.

export interface RevealProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** 開或關。關的時候整段收成 0 高，裡面的東西也不能被 Tab 到。 */
  open: boolean;
  children?: React.ReactNode;
}

function Reveal({ open, children, className, ...props }: RevealProps) {
  // 收合的 300ms 裡繼續畫上一次打開時的內容：呼叫端常常在關的同時就把錯誤訊息清成
  // null，不留住的話第一格就空了，只剩一段空白在縮。
  const [kept, setKept] = React.useState(children);
  if (open && kept !== children) setKept(children);

  return (
    <div
      data-slot="reveal"
      data-state={open ? "open" : "closed"}
      aria-hidden={!open || undefined}
      inert={!open}
      className={cn(
        // minmax(0, …)：軌道的自動最小值是 min-content，裸的 0fr 收不到底。
        "grid transition-[grid-template-rows,opacity] duration-300 ease-standard motion-reduce:transition-none",
        open ? "grid-rows-[minmax(0,1fr)] opacity-100" : "grid-rows-[minmax(0,0fr)] opacity-0",
        className,
      )}
      {...props}
    >
      {/* min-w-0：一行切不斷的長字要在裡面截斷，不能把外框撐寬。 */}
      <div className="min-w-0 overflow-hidden">{open ? children : kept}</div>
    </div>
  );
}

export interface AnimatedHeightProps extends React.ComponentProps<"div"> {
  children?: React.ReactNode;
}

/** A box whose height follows its content smoothly: show all, chips that wrap,
 *  a step swapped for a taller one. The content is measured, and the box moves
 *  to that height rather than snapping to it. */
function AnimatedHeight({ children, className, ...props }: AnimatedHeightProps) {
  const inner = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number>();

  React.useLayoutEffect(() => {
    const el = inner.current;
    // 沒有 ResizeObserver 的環境（jsdom、很舊的瀏覽器）就不動畫，高度照內容走。
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      data-slot="animated-height"
      style={{ height }}
      className={cn(
        "overflow-hidden transition-[height] duration-300 ease-standard motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      {/* flow-root：子元素的 margin 不會穿出去，量到的高度才是畫出來的高度。 */}
      <div ref={inner} className="flow-root">
        {children}
      </div>
    </div>
  );
}

export { Reveal, AnimatedHeight };
