"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

// Scroll Area — built in code first, then drawn into the Figma library
// (page "Scroll Area", component set 2880:326).
//
// A bounded region that scrolls vertically, horizontally or both. It scrolls
// natively, so its bar is the site's own scrollbar: globals.css sets
// `scrollbar-width: thin` and the --scrollbar-thumb colours on every element,
// which means a region and the page around it scroll alike on every system:
// overlay bars that show while scrolling on macOS, a thin bar on Windows. An
// earlier pass drew its own bar with Radix, which looked like neither. Give
// it a fixed height (or width) and an aria-label; Tab focuses it and the
// arrow keys and PageUp / PageDown scroll it.

type Edges = { top: boolean; bottom: boolean; left: boolean; right: boolean };
const NONE: Edges = { top: false, bottom: false, left: false, right: false };

/** Which edges of a scrolling element have content hidden past them. */
function useHiddenEdges(ref: React.RefObject<HTMLElement | null>, enabled = true): Edges {
  const [edges, setEdges] = React.useState<Edges>(NONE);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const measure = () => {
      // 1px 的餘裕：縮放過的頁面上 scrollTop 會是小數，到底了也差一點點。
      const next = {
        top: el.scrollTop > 1,
        bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 1,
        left: el.scrollLeft > 1,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      };
      setEdges((prev) => ((Object.keys(next) as (keyof Edges)[]).every((k) => prev[k] === next[k]) ? prev : next));
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [ref, enabled]);
  return edges;
}

/** 「top bottom」這樣的字串，列出還有內容藏著的邊；呼叫端可以拿它加樣式。 */
const edgeList = (edges: Edges) =>
  (Object.keys(edges) as (keyof Edges)[]).filter((k) => edges[k]).join(" ") || undefined;

/** A mask that fades each edge only while content is hidden past it. */
function fadeMask(edges: Edges, size: string): React.CSSProperties {
  const at = (hidden: boolean) => (hidden ? size : "0px");
  const image =
    `linear-gradient(to bottom, transparent, #000 ${at(edges.top)}, #000 calc(100% - ${at(edges.bottom)}), transparent), ` +
    `linear-gradient(to right, transparent, #000 ${at(edges.left)}, #000 calc(100% - ${at(edges.right)}), transparent)`;
  return { maskImage: image, WebkitMaskImage: image, maskComposite: "intersect", WebkitMaskComposite: "source-in" };
}

const overflow = {
  vertical: "overflow-x-hidden overflow-y-auto",
  horizontal: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};

/* A scrollbar runs the full length of the box that scrolls, so flush against a
 * rounded shell its ends were cut by the corners. The shell keeps 8 clear on the
 * side each bar sits, and the viewport drops its own radius there: at 8 in, a
 * 16 corner takes only 2 off the bar's end, which its rounded thumb absorbs. */
const barSide = {
  vertical: ["pr-2", "rounded-r-none"],
  horizontal: ["pb-2", "rounded-b-none"],
  both: ["pr-2 pb-2", "rounded-r-none rounded-b-none"],
};

export interface ScrollAreaProps extends React.ComponentProps<"div"> {
  /** 往哪個方向捲。horizontal 與 both 預設跟容器一樣寬，內容比較寬時在裡面捲，不會把區塊撐開。 */
  orientation?: "vertical" | "horizontal" | "both";
  /** 還有內容藏在某一邊時，那一邊淡出。捲到底就不淡。 */
  fade?: boolean;
  /** 給捲動的那一層（viewport）加 class，例如內距。 */
  viewportClassName?: string;
}

/** Two layers: the outer one takes the size, border and radius, the inner one
 *  scrolls, so a fade masks the content and never the border around it. */
function ScrollArea({
  orientation = "vertical",
  fade = false,
  viewportClassName,
  className,
  children,
  // 會捲動、會被 Tab 停住的是 viewport，tabIndex 交給它。
  tabIndex = 0,
  ...props
}: ScrollAreaProps) {
  const viewport = React.useRef<HTMLDivElement>(null);
  const edges = useHiddenEdges(viewport, fade);
  return (
    <div
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", barSide[orientation][0], orientation !== "vertical" && "w-full", className)}
      {...props}
    >
      <div
        ref={viewport}
        data-slot="scroll-area-viewport"
        tabIndex={tabIndex}
        data-edges={fade ? edgeList(edges) : undefined}
        style={fade ? fadeMask(edges, "1.5rem") : undefined}
        className={cn(
          "size-full rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-outline) focus-visible:outline-solid",
          overflow[orientation],
          barSide[orientation][1],
          viewportClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export interface ScrollFadeProps extends React.ComponentProps<"div"> {
  /** 每一邊淡出的距離（CSS 長度）。 */
  fadeSize?: string;
}

/** A box that scrolls top to bottom and fades an edge while content is
 *  hidden past it. It needs no set height: cap it with max-height and it fades
 *  only once it overflows. */
function ScrollFade({ fadeSize = "1.5rem", className, style, ...props }: ScrollFadeProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const edges = useHiddenEdges(ref);
  return (
    <div
      ref={ref}
      data-slot="scroll-fade"
      data-edges={edgeList(edges)}
      className={cn("overflow-y-auto", className)}
      style={{ ...fadeMask(edges, fadeSize), ...style }}
      {...props}
    />
  );
}

export { ScrollArea, ScrollFade, useHiddenEdges };
