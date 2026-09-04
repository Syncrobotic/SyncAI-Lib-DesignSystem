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
const trackClasses =
  "inline-flex h-[36px] items-center rounded-[8px] border px-[2px] py-px " +
  "border-[#e5e7eb] bg-[#f5f5f5] dark:border-[#2a2446] dark:bg-[#161626]";

const itemClasses =
  "flex h-[32px] cursor-pointer items-center rounded-[8px] border border-transparent px-[17px] " +
  "text-[12px] font-bold capitalize leading-[16px] outline-none transition-colors " +
  "focus-visible:ring-2 focus-visible:ring-ring/50 " +
  "disabled:pointer-events-none disabled:opacity-40 " +
  // Unselected. Hover is scoped to `data-[state=off]` so it never ties with the
  // selected background on specificity.
  "data-[state=off]:text-[#636b78] dark:data-[state=off]:text-[#9ca3af] " +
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
    <div data-slot="segmented" role="radiogroup" className={cn(trackClasses, className)} {...props}>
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
            className={itemClasses}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export { Segmented };
