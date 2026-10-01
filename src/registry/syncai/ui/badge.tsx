import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap font-sans font-bold transition-colors [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        primary: "",
        success: "",
        warning: "",
        error: "",
        info: "",
      },
      tone: {
        solid: "",
        soft: "",
      },
      size: {
        lg: "h-8 px-4 text-sm",
        md: "h-6 px-4 text-xs",
        sm: "h-5 px-2 text-[10px] tracking-[0.5px] capitalize",
      },
      shape: {
        square: "rounded-sm",
        rounded: "rounded-full",
        circle: "aspect-square justify-center rounded-full p-0",
      },
      dot: {
        true: "size-2 shrink-0 rounded-full border-2 border-white p-0",
      },
    },
    compoundVariants: [
      // Solid tone — filled background. 底走 --semantic-*-fill 而不是 --semantic-*：
      // 後者在深色是另一組亮值，那組是給「壓在暗底上的字與圖示」用的，當成填色
      // 用會讓深色的實心徽章變成螢光綠／螢光藍，而且跟 Chip 的同語意實心底對不上
      // （Chip 兩個模式同值）。填色兩個模式同值，壓在上面的字也就固定（--on-*）。
      // 同 Chip：主要徽章跟著當下品牌，不是永遠 Syncrobotic 紫。
      { variant: "primary", tone: "solid", className: "bg-(--brand-active) text-white" },
      { variant: "success", tone: "solid", className: "bg-(--semantic-success-fill) text-(--on-success)" },
      { variant: "warning", tone: "solid", className: "bg-(--semantic-warning-fill) text-(--on-warning)" },
      { variant: "error", tone: "solid", className: "bg-(--semantic-error-fill) text-(--on-error)" },
      { variant: "info", tone: "solid", className: "bg-(--semantic-info-fill) text-(--on-info)" },

      // Soft tone — tinted background, colored text. Colors come from CSS
      // custom properties scoped per :root/.dark/.light (see globals.css)
      // rather than Tailwind's `dark:` variant: `dark:` matches *any*
      // `.dark` ancestor (including a globally dark <html>), which would
      // leak dark colors into a docs page's forced-light preview panel.
      // Primary neutralizes to a glass chip on dark surfaces; semantic
      // colors keep a readable tint.
      {
        variant: "primary",
        tone: "soft",
        className: "bg-(--badge-primary-soft-bg) text-(--badge-primary-soft-fg)",
      },
      {
        variant: "success",
        tone: "soft",
        className: "bg-(--badge-success-soft-bg) text-(--badge-success-soft-fg)",
      },
      {
        variant: "warning",
        tone: "soft",
        className: "bg-(--badge-warning-soft-bg) text-(--badge-warning-soft-fg)",
      },
      {
        variant: "error",
        tone: "soft",
        className: "bg-(--badge-error-soft-bg) text-(--badge-error-soft-fg)",
      },
      {
        variant: "info",
        tone: "soft",
        className: "bg-(--badge-info-soft-bg) text-(--badge-info-soft-fg)",
      },

      // Circular numeric/counter badges use a smaller, tighter type scale.
      { shape: "circle", size: "sm", className: "size-5 text-[10px] normal-case tracking-normal" },
      { shape: "circle", size: "md", className: "size-6 text-[10px] normal-case tracking-normal" },
      { shape: "circle", size: "lg", className: "size-8 text-xs normal-case tracking-normal" },
    ],
    defaultVariants: { variant: "primary", tone: "solid", size: "md", shape: "square" },
  },
);

export interface BadgeProps extends React.ComponentProps<"span">, VariantProps<typeof badgeVariants> {
  /** Renders a bare notification dot (no content) sized/positioned by the caller. */
  dot?: boolean;
}

function Badge({
  className,
  variant = "primary",
  tone = "solid",
  size = "md",
  shape = "square",
  dot,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      data-tone={tone}
      className={cn(badgeVariants({ variant, tone, size, shape, dot }), className)}
      {...props}
    >
      {dot ? null : children}
    </span>
  );
}

export { Badge, badgeVariants };
