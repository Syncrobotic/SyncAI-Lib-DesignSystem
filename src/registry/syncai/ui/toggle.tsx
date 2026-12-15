"use client";

import * as React from "react";
import { Toggle as TogglePrimitive, ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Toggle (2642:253) and Toggle Group (2655:606).
//
// An on/off button for a layer or an option — show a layer, follow the robot.
// It speaks Segmented's language: on is the brand tint with brand bold text,
// hover is Segmented's hover. Disabled uses fill/disabled and text/disabled,
// no opacity; disabled-and-on goes solid grey like a disabled checked Switch.
// Height 36, radius 8, padding 12, gap 8.
//
// Each variant only re-points the --tgl-* variables, so the state rules are
// written once and never compete with a variant on specificity.
//
// Focus uses the system's grey ring (--focus-outline), not the file's brand one
// — the same ruling every other control follows.

const toggleVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border font-sans text-[12px] leading-none font-bold whitespace-nowrap",
    "outline-none transition-[background-color,border-color,color,box-shadow] duration-150 motion-reduce:transition-none",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--focus-outline)",
    "data-[state=off]:border-(--tgl-off-border) data-[state=off]:text-(--text-tertiary)",
    "not-disabled:data-[state=off]:hover:border-(--tgl-hover-border) not-disabled:data-[state=off]:hover:bg-(--tgl-hover-bg) not-disabled:data-[state=off]:hover:text-(--tgl-hover-fg)",
    "data-[state=on]:border-(--tgl-on-border) data-[state=on]:bg-(--tgl-on-bg) data-[state=on]:text-(--tgl-on-fg) data-[state=on]:shadow-(--tgl-on-shadow)",
    "disabled:cursor-not-allowed",
    "disabled:data-[state=off]:border-(--border) disabled:data-[state=off]:bg-(--fill-disabled) disabled:data-[state=off]:text-(--text-disabled)",
    "disabled:data-[state=on]:border-transparent disabled:data-[state=on]:bg-(--tgl-dison-bg) disabled:data-[state=on]:bg-none disabled:data-[state=on]:text-(--tgl-dison-fg) disabled:data-[state=on]:shadow-none",
  ],
  {
    variants: {
      /** 外觀。default 是單獨一顆、沒開時有外框；ghost 沒開時沒有外框，適合工具列；segmented 與 capsule 是放進 Toggle Group 軌道裡的樣子，通常由 ToggleGroup 自動帶入。 */
      variant: {
        /** A standalone toggle, outlined when off. */
        default: "h-9 rounded-sm px-3",
        /** No outline until it is hovered or on. */
        ghost: "h-9 rounded-sm px-3 [--tgl-off-border:transparent]",
        /** An item inside a segmented track: 32 high, radius 4, concentric with the track. */
        segmented: "h-8 rounded-xs px-3 [--tgl-off-border:transparent]",
        /** An item inside a capsule track: full radius, solid brand when on, like the Tabs capsule. */
        capsule: [
          "h-10 rounded-full px-6",
          "[--tgl-off-border:transparent] [--tgl-hover-border:transparent] [--tgl-hover-bg:var(--tab-capsule-hover-bg)] [--tgl-hover-fg:var(--tab-active-fg)]",
          "[--tgl-on-border:transparent] [--tgl-on-bg:var(--brand-active)] [--tgl-on-fg:#ffffff] [--tgl-on-shadow:0_0_#0000]",
        ],
      },
      /** icon 是正方形，給只有圖示沒有文字的 Toggle，這時一定要給 aria-label。 */
      size: {
        default: "",
        /** Icon only: a square the height of the toggle. */
        icon: "aspect-square px-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ToggleVariantProps = VariantProps<typeof toggleVariants>;

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & ToggleVariantProps) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size }), className)}
      {...props}
    />
  );
}

/* ------------------------------- Toggle Group ------------------------------- */

export type ToggleGroupVariant = "segmented" | "capsule" | "spaced" | "ghost";

/** What each group style makes of its items. */
const itemVariant = {
  segmented: "segmented",
  capsule: "capsule",
  spaced: "default",
  ghost: "ghost",
} as const satisfies Record<ToggleGroupVariant, ToggleVariantProps["variant"]>;

const ToggleGroupContext = React.createContext<{ variant: ToggleGroupVariant; size: ToggleVariantProps["size"] }>({
  variant: "segmented",
  size: "default",
});

const toggleGroupVariants = cva("inline-flex w-fit data-[orientation=vertical]:w-40 data-[orientation=vertical]:flex-col", {
  variants: {
    variant: {
      // The Segmented control's own track: 36 tall (the 2026-12-09 ruling, not
      // the 40 this page draws), padded so its 32 items sit concentric.
      segmented:
        "items-center rounded-sm border border-border bg-(--tgl-track-bg) px-1 py-px data-[orientation=vertical]:items-stretch data-[orientation=vertical]:p-1",
      capsule:
        "items-center rounded-full border border-(--tab-track-border) bg-(--tab-track-bg) p-1 shadow-[0_1px_2px_0_rgba(0,0,0,0.08)] backdrop-blur-md",
      spaced: "items-center gap-2 data-[orientation=vertical]:items-stretch",
      ghost: "items-center gap-1 data-[orientation=vertical]:items-stretch",
    },
  },
  defaultVariants: { variant: "segmented" },
});

type ToggleGroupProps = React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  /** 群組的樣式。segmented 是一條有外框的軌道；capsule 跟 Tabs 的膠囊同一套，只有橫排；spaced 是分開的 Toggle，間距 8；ghost 沒有外框，間距 4。每一項會自動用對應的 Toggle 外觀。 */
  variant?: ToggleGroupVariant;
  /** 傳給每一項的尺寸。icon 讓每一項變成只有圖示的正方形。 */
  size?: ToggleVariantProps["size"];
};

function ToggleGroup({ className, variant = "segmented", size = "default", children, ...props }: ToggleGroupProps) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      className={cn(toggleGroupVariants({ variant }), className)}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const { variant, size } = React.useContext(ToggleGroupContext);
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        toggleVariants({ variant: itemVariant[variant], size }),
        // Stacked, the items fill the column and read from the left.
        "in-data-[orientation=vertical]:w-full in-data-[orientation=vertical]:justify-start",
        className,
      )}
      {...props}
    />
  );
}

export { Toggle, ToggleGroup, ToggleGroupItem, toggleVariants };
