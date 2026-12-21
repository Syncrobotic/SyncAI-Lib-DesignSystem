"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedProps
  extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  options: SegmentedOption[];
  /** Controlled selection. Pair with `onValueChange`. */
  value?: string;
  /** Uncontrolled initial selection. Defaults to the first enabled option. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** `hug` sizes each segment to its label; `fill` stretches the track to its
   *  container and splits it evenly (Figma 14:30, width=Fill). */
  width?: "hug" | "fill";
  /** `icon`: 28×28 square segments 4 apart, radius 4 (Theme Toggle 2718:351). Give
   *  each label an sr-only name next to its icon. */
  size?: "default" | "icon";
}

// SyncAI Component Library › Button › Layout (segmented)
// Figma — component set 14:30 (Selected/Default/Hover × light/dark); assembled
// tracks 1201:1537 (light) / 1231:365 (dark).
//
// One value deliberately departs from the file: every segment carries the selected
// chip's box (px-17 plus a 1px border, transparent when unselected), where Figma
// gives an unselected segment px-16 and no border. Figma can afford that because its
// chip is absolutely positioned inside a fixed-width cell and its example never moves
// the selection; here a segment would grow 4px on selection and shove its neighbours
// sideways.
// 軌道原本穿 #e5e7eb / #f5f5f5 / #2a2446 這組寫死的 slate，跟系統自己的淡紫灰
// 不是同一種灰。改吃 token：亮色的底是頁面底色（#f5f4fa，跟 #f5f5f5 差不到一階，
// 但帶著系統的紫），深色的底是面板色（#161626，跟原本同值），框線兩個模式都交給
// --border，跟 Card、Table 同一條線。
//
// 軌道 36 / 項目 32 是 Button 頁（4:243）的規格。元件庫後來另開了一個 Toggle
// Group 頁（2655:186），同一個東西在那裡畫成 40 —— 兩份 Figma 規格互相矛盾。
// 2026-12-09 由使用者裁定以 36 為準，所以這裡不是漏改，是選過的。
const trackClasses =
  "inline-flex h-[36px] items-center rounded-sm border border-border px-1 py-px " +
  "bg-(--bg-base) dark:bg-(--bg-surface)";

const itemClasses =
  "flex h-[32px] cursor-pointer items-center rounded-sm border border-transparent px-4 " +
  "text-[12px] font-bold capitalize leading-[1.2] outline-none transition-colors " +
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline) " +
  "unavailable:cursor-not-allowed unavailable:text-(--text-disabled) " +
  // Unselected. Hover is scoped to `data-[state=off]` so it never ties with the
  // selected background on specificity.
  "data-[state=off]:text-(--text-secondary) " +
  "data-[state=off]:hover:bg-[color-mix(in_srgb,var(--brand-active)_10%,transparent)] data-[state=off]:hover:text-[var(--brand-active)] " +
  "dark:data-[state=off]:hover:bg-white/10 dark:data-[state=off]:hover:text-white " +
  // Selected.
  "data-[state=on]:border-[color-mix(in_srgb,var(--brand-active)_20%,transparent)] data-[state=on]:bg-[color-mix(in_srgb,var(--brand-active)_15%,transparent)] " +
  "data-[state=on]:text-[var(--brand-active)] data-[state=on]:backdrop-blur-[4px] " +
  "dark:data-[state=on]:border-[color-mix(in_srgb,var(--brand-active)_70%,transparent)] dark:data-[state=on]:bg-[color-mix(in_srgb,var(--brand-active)_30%,transparent)] " +
  "dark:data-[state=on]:text-[var(--brand-active-tint)] dark:data-[state=on]:shadow-[0_0_8px_0_color-mix(in_srgb,var(--brand-active)_25%,transparent)]";

function Segmented({
  options,
  value,
  defaultValue,
  onValueChange,
  width = "hug",
  size = "default",
  className,
  ...props
}: SegmentedProps) {
  const firstEnabled = options.find((o) => !o.disabled)?.value;
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? firstEnabled);
  const selected = value ?? uncontrolled;
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const select = (next: string, index: number) => {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
    refs.current[index]?.focus();
  };

  // Arrow keys move the selection, matching how a radio group behaves. Skips
  // disabled options and wraps at both ends.
  const step = (from: number, delta: number) => {
    for (let i = 1; i <= options.length; i++) {
      const next = (from + delta * i + options.length * i) % options.length;
      if (!options[next].disabled) return next;
    }
    return from;
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const to =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? step(index, 1)
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? step(index, -1)
          : event.key === "Home"
            ? step(-1, 1)
            : event.key === "End"
              ? step(0, -1)
              : index;
    if (to === index) return;
    event.preventDefault();
    select(options[to].value, to);
  };

  return (
    <div data-slot="segmented" role="radiogroup" data-width={width}
      className={cn(trackClasses, width === "fill" && "flex w-full", size === "icon" && "gap-1", className)} {...props}>
      {options.map((option, index) => {
        const isSelected = option.value === selected;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={option.disabled}
            data-slot="segmented-item"
            data-state={isSelected ? "on" : "off"}
            // Roving tabindex: the group is one tab stop, arrows move within it.
            tabIndex={isSelected ? 0 : -1}
            onClick={() => select(option.value, index)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              itemClasses,
              width === "fill" && "min-w-0 flex-1 justify-center",
              size === "icon" && "size-7 justify-center rounded-xs px-0 [&_svg]:size-4",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export { Segmented };
