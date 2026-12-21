"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Kbd } from "./kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

// Item Strip — Figma 2912:311 (page "Item Strip" 2912:6), drawn back from this code.
//
// Moving between the items of one task: previous and next around the position
// in words, and one segment per item in its state's colour. The segments share
// the width, so 2 items or 50 keep the same height. The current item is a
// taller bar in the text colour, never a ring, so it is not mistaken for focus.
// The arrows are the 44 touch path; the segments are an overview to jump with
// a pointer, and one Tab stop that ← → Home End move through.

export type ItemStripState = "done" | "changed" | "untouched";

export interface ItemStripItem {
  key: string;
  /** The item in words: the segment's name and tooltip. */
  label: string;
  state?: ItemStripState;
}

export const defaultItemStripLabels = {
  strip: "Items",
  previous: "Previous item",
  next: "Next item",
  /** The item is passed too, for labels that name it. */
  position: ((n, total) => `${n} / ${total}`) as (n: string, total: string, item: ItemStripItem) => string,
  done: "Done",
  changed: "Changed",
  untouched: "Not started",
};
export type ItemStripLabels = typeof defaultItemStripLabels;

const FILL: Record<ItemStripState, string> = {
  done: "bg-(--semantic-success)",
  changed: "bg-(--semantic-warning)",
  untouched: "bg-(--progress-track) shadow-[inset_0_0_0_1px_var(--border)]",
};

export interface ItemStripProps extends React.ComponentProps<"div"> {
  items: ItemStripItem[];
  /** The current item's key. */
  current: string;
  onCurrentChange: (key: string) => void;
  /**
   * Page-wide keys for previous and next, quiet while someone types and shown
   * in the arrows' tooltips. Leave out when the page binds its own.
   */
  keys?: { previous: string; next: string; previousLabel?: string; nextLabel?: string };
  /** BCP 47 tag for the numbers; the browser's when left out. */
  locale?: string;
  labels?: Partial<ItemStripLabels>;
  /** Where the tooltips mount; `document.body` by default. */
  container?: HTMLElement | null;
}

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

function ItemStrip({ items, current, onCurrentChange, keys, locale, labels: labelsProp, container, className, ...props }: ItemStripProps) {
  const labels = { ...defaultItemStripLabels, ...labelsProp };
  const found = items.findIndex((i) => i.key === current);
  const index = found < 0 ? 0 : found;
  const [focus, setFocus] = React.useState<number | null>(null);
  const segs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const pick = React.useCallback(
    (i: number) => {
      const to = items[Math.max(0, Math.min(i, items.length - 1))];
      if (to && to.key !== current) onCurrentChange(to.key);
    },
    [items, current, onCurrentChange],
  );

  React.useEffect(() => {
    if (!keys || items.length < 2) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return;
      if (event.key === keys.previous) pick(index - 1);
      else if (event.key === keys.next) pick(index + 1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keys, items.length, index, pick]);

  if (items.length < 2) return null;

  const fmt = (n: number) => new Intl.NumberFormat(locale).format(n);
  const tab = focus ?? index;
  const name = (item: ItemStripItem) => `${item.label}, ${labels[item.state ?? "untouched"]}`;

  const onKeyDown = (event: React.KeyboardEvent) => {
    const to = { ArrowRight: tab + 1, ArrowLeft: tab - 1, Home: 0, End: items.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(to, items.length - 1));
    setFocus(next);
    segs.current[next]?.focus();
  };

  const arrow = (dir: "previous" | "next") => {
    const Icon = dir === "previous" ? ChevronLeft : ChevronRight;
    const key = keys ? (dir === "previous" ? (keys.previousLabel ?? keys.previous) : (keys.nextLabel ?? keys.next)) : null;
    const disabled = dir === "previous" ? index === 0 : index === items.length - 1;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 shrink-0"
            aria-label={labels[dir]}
            aria-keyshortcuts={keys?.[dir]}
            disabled={disabled}
            onClick={() => pick(dir === "previous" ? index - 1 : index + 1)}
          >
            <Icon aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent container={container} className="flex items-center gap-2 px-3 py-1.5">
          {labels[dir]}
          {key ? <Kbd>{key}</Kbd> : null}
        </TooltipContent>
      </Tooltip>
    );
  };

  return (
    <div data-slot="item-strip" className={cn("flex w-full flex-col gap-1", className)} {...props}>
      <div className="flex items-center gap-2">
        {arrow("previous")}
        <p aria-live="polite" className="min-w-0 flex-1 truncate text-center font-sans text-[14px]/[20px] font-bold text-(--text-primary) tabular-nums">
          {labels.position(fmt(index + 1), fmt(items.length), items[index])}
        </p>
        {arrow("next")}
      </div>
      <div
        role="group"
        aria-label={labels.strip}
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocus(null);
        }}
        className="flex items-center gap-0.5 px-1"
      >
        {items.map((item, i) => (
          <Tooltip key={item.key}>
            <TooltipTrigger asChild>
              <button
                ref={(el) => {
                  segs.current[i] = el;
                }}
                type="button"
                tabIndex={i === tab ? 0 : -1}
                aria-label={name(item)}
                aria-current={i === index ? "step" : undefined}
                data-state={item.state ?? "untouched"}
                onClick={() => pick(i)}
                onFocus={() => setFocus(i)}
                // A 24 tall target around a bar as thin as the count makes it.
                className="group flex h-6 min-w-0 flex-1 cursor-pointer items-center outline-none"
              >
                <span
                  className={cn(
                    "w-full rounded-full transition-[height,opacity] group-hover:opacity-70",
                    "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-(--focus-outline)",
                    i === index ? "h-3 bg-(--text-primary)" : cn("h-2", FILL[item.state ?? "untouched"]),
                  )}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent container={container} className="px-3 py-1.5">{name(item)}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}

export { ItemStrip };
