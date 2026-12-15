import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Icon Tile — component set 2675:315.
//
// A tinted square (or circle) that holds one icon. sm 32 / md 40 / lg 48 with
// radius 8, xl 64 with radius 16; the icon is 16 / 20 / 24 / 24. Tones: neutral
// is the brand tint, muted the grey one Item and navigation menus use, and
// warning / danger the status tile / tint colours. An optional status dot sits
// on the corner, ringed in bg/header so it cuts out of the tile.

const iconTileVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center [&_svg]:shrink-0",
  {
    variants: {
      /** 色調。neutral 是品牌淡色，給一般類別；muted 是灰，給 Item 與導覽選單；warning、danger 表示嚴重程度。狀態點跟著色調換色。 */
      tone: {
        neutral: "bg-(--it-neutral-bg) text-(--it-neutral-fg) [--it-dot:var(--it-neutral-dot)]",
        muted: "bg-(--it-muted-bg) text-(--it-muted-fg) [--it-dot:var(--it-muted-dot)]",
        warning: "bg-(--it-warning-bg) text-(--it-warning-fg) [--it-dot:var(--it-warning-dot)]",
        danger: "bg-(--it-danger-bg) text-(--it-danger-fg) [--it-dot:var(--it-danger-dot)]",
      },
      /** sm 32、md 40、lg 48、xl 64；圖示依序是 16、20、24、24。xl 的圓角是 16，其餘 8。 */
      size: {
        sm: "size-8 rounded-sm [&_svg]:size-4 [--it-dot-size:8px]",
        md: "size-10 rounded-sm [&_svg]:size-5 [--it-dot-size:10px]",
        lg: "size-12 rounded-sm [&_svg]:size-6 [--it-dot-size:10px]",
        xl: "size-16 rounded-lg [&_svg]:size-6 [--it-dot-size:12px]",
      },
      /** square 是圓角方塊，circle 是全圓；在圓形上，狀態點會往內收到圓邊上。 */
      shape: {
        square: "[--it-dot-inset:-2px]",
        // On a circle the corner is empty air, so the dot moves in onto the rim.
        circle: "rounded-full [--it-dot-inset:2px]",
      },
    },
    defaultVariants: { tone: "neutral", size: "md", shape: "square" },
  },
);

export interface IconTileProps extends React.ComponentProps<"span">, VariantProps<typeof iconTileVariants> {
  /** Shows the corner status dot. */
  dot?: boolean;
}

function IconTile({ className, tone, size, shape, dot = false, children, ...props }: IconTileProps) {
  return (
    <span
      data-slot="icon-tile"
      className={cn(iconTileVariants({ tone, size, shape }), className)}
      {...props}
    >
      {children}
      {dot ? (
        <span
          data-slot="icon-tile-dot"
          aria-hidden="true"
          className="absolute top-(--it-dot-inset) right-(--it-dot-inset) size-(--it-dot-size) rounded-full bg-(--it-dot) ring-2 ring-(--it-ring)"
        />
      ) : null}
    </span>
  );
}

export { IconTile, iconTileVariants };
