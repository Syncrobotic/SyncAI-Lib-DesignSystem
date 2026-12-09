import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// 按鈕文字：Title Case、字距 0。這是元件庫 Button 說明（8:95）寫定的 ——
// 「按鈕文字用 Title Case、字距 0；介系詞／冠詞／連接詞小寫（to, of, and…），
// 例：Return to Dock。中文不受影響。」基底原本帶 tracking-[1.1px]，那是全大寫
// 時期留下的。大寫小標（WARNING、BATTERY 這類）仍然保留 1.1px，但那不是按鈕。
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-[14px]/[1.2] font-bold cursor-pointer transition-[color,background-color,border-color,box-shadow,filter] duration-200 ease-out disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:border-destructive aria-invalid:ring-destructive/20",
  {
    variants: {
      /** 這顆按鈕在畫面上的份量。一個區塊裡只該有一顆 default。 */
      variant: {
        // SyncAI Component Library › Button › Variant=Primary
        // Figma — light: 8:132/126/120/102 · dark: 8:297/291/285
        // Both modes are value-identical, so no `dark:` split. Guards match the
        // Destructive variant: `not-active` keeps hover from tying with active on
        // the same property, `not-disabled` lifts the focus border over the base.
        //
        // No focus ring override: Figma's Primary "Focused" node (8:267) is a
        // duplicate of Disabled — opacity 40% and a desaturation layer, with no
        // outline child at all — so there is nothing to read a ring from. The base
        // ring is --ring at 50%, which in light IS this variant's purple.
        default:
          "border border-[var(--btn-border-primary)] bg-primary bg-[image:var(--btn-gradient-primary)] text-white " +
          "shadow-[var(--btn-glow-primary-default)] " +
          "hover:not-active:bg-[image:var(--btn-gradient-primary-hover)] hover:not-active:shadow-[var(--btn-glow-primary-hover)] " +
          "active:bg-[image:var(--btn-gradient-primary-active)] active:shadow-[var(--btn-inset-primary-active)] " +
          "focus-visible:not-disabled:border-[var(--btn-border-primary)] " +
          "unavailable:not-aria-busy:border-transparent unavailable:not-aria-busy:bg-(--fill-disabled) unavailable:not-aria-busy:bg-[image:none] unavailable:not-aria-busy:text-(--text-disabled) unavailable:not-aria-busy:shadow-none",
        // SyncAI Component Library › Button › Variant=Destructive
        // Figma — light: 8:198/204/213/219/228 · dark: 8:336/342/351/357/366
        // Both modes are value-identical, so no `dark:` split is needed. The file's
        // dark hover is missing the glow; the designer confirmed that's a slip, so
        // the glow is applied in both modes here.
        // `not-active` keeps hover from tying with active on the same property
        // (equal specificity would leave the winner up to Tailwind's emit order),
        // and `not-disabled` lifts the focus overrides to (0,3,0) so they beat
        // the base ring/border, which point at the purple --ring.
        destructive:
          "border border-[var(--btn-border-destructive)] bg-destructive bg-[image:var(--btn-gradient-destructive)] text-white " +
          "hover:not-active:bg-[image:var(--btn-gradient-destructive-hover)] hover:not-active:shadow-[var(--btn-glow-destructive-hover)] " +
          "active:bg-[image:var(--btn-gradient-destructive-active)] active:shadow-[var(--btn-inset-destructive-active)] " +
          "focus-visible:not-disabled:border-[var(--btn-border-destructive)] focus-visible:not-disabled:ring-[var(--btn-ring-destructive)] " +
          // 停用時邊框留著，不像 Primary 收掉：8:228 與 8:366 都畫 border-default，
          // 也就是我們的 --border（兩個模式的值都對得上）。沒有底色的紅可以靠
          // 形狀被認出來，一塊沒有邊的灰磚不行。
          "unavailable:not-aria-busy:border-(--border) unavailable:not-aria-busy:bg-(--fill-disabled) unavailable:not-aria-busy:bg-[image:none] unavailable:not-aria-busy:text-(--text-disabled) unavailable:not-aria-busy:shadow-none",
        // SyncAI Component Library › Button › Variant=Secondary
        // Figma — light: 8:96/144/138/159 · dark: 8:405/411/417/432
        // The modes genuinely diverge here (light tints purple; dark tints white,
        // then lavender once you interact), so every mode-dependent value goes
        // through a CSS var and `dark:` wins on specificity instead of on the order
        // Tailwind happens to emit equal-specificity rules.
        //
        // Two things in the file are deliberately not reproduced:
        //   * light Focused (8:108) is a Primary gradient with white text — a copy
        //     of the Primary node rather than a Secondary focus state, so the base
        //     ring is left in place.
        //   * the dark column's Hover/Active/Disabled are font-semibold with no
        //     uppercase (the label is literally typed "LABEL") while Default and
        //     the whole light column are bold + uppercase. Type stays bold here.
        // `0 0 #0000` rather than `none` for the empty shadows: `none` collapses the
        // whole box-shadow chain, which would swallow the focus ring.
        secondary:
          "[--sec-bg:color-mix(in_srgb,var(--brand-active)_5%,transparent)] [--sec-border:color-mix(in_srgb,var(--brand-active)_20%,transparent)] [--sec-fg:var(--brand-active)] [--sec-shadow:0_0_#0000] " +
          "[--sec-bg-hover:color-mix(in_srgb,var(--brand-active)_12%,transparent)] [--sec-border-hover:color-mix(in_srgb,var(--brand-active)_40%,transparent)] [--sec-shadow-hover:0_0_#0000] " +
          "[--sec-bg-active:color-mix(in_srgb,var(--brand-active)_18%,transparent)] [--sec-border-active:color-mix(in_srgb,var(--brand-active)_20%,transparent)] [--sec-shadow-active:inset_0_2px_4px_0_color-mix(in_srgb,var(--brand-active)_8%,transparent)] " +
          "[--sec-bg-disabled:var(--fill-disabled)] [--sec-border-disabled:var(--border)] [--sec-fg-disabled:var(--text-disabled)] " +
          "dark:[--sec-bg:rgba(255,255,255,0.05)] dark:[--sec-border:rgba(255,255,255,0.2)] dark:[--sec-fg:rgba(255,255,255,0.9)] dark:[--sec-shadow:0_0_15px_0_rgba(255,255,255,0.08)] " +
          "dark:[--sec-bg-hover:rgba(241,223,255,0.12)] dark:[--sec-border-hover:rgba(241,223,255,0.85)] dark:[--sec-shadow-hover:0_0_15px_0_rgba(241,223,255,0.08)] " +
          "dark:[--sec-bg-active:rgba(241,223,255,0.18)] dark:[--sec-border-active:rgba(241,223,255,0.9)] dark:[--sec-shadow-active:0_0_#0000] " +
          "dark:[--sec-bg-disabled:var(--fill-disabled)] dark:[--sec-border-disabled:var(--border)] dark:[--sec-fg-disabled:var(--text-disabled)] " +
          "border border-[var(--sec-border)] bg-[var(--sec-bg)] text-[var(--sec-fg)] shadow-[var(--sec-shadow)] backdrop-blur-[4px] " +
          "hover:not-active:border-[var(--sec-border-hover)] hover:not-active:bg-[var(--sec-bg-hover)] hover:not-active:shadow-[var(--sec-shadow-hover)] dark:hover:not-active:text-white " +
          "active:border-[var(--sec-border-active)] active:bg-[var(--sec-bg-active)] active:shadow-[var(--sec-shadow-active)] dark:active:text-white " +
          "focus-visible:not-disabled:border-[var(--sec-border)] " +
          "unavailable:not-aria-busy:border-[var(--sec-border-disabled)] unavailable:not-aria-busy:bg-[var(--sec-bg-disabled)] unavailable:not-aria-busy:bg-[image:none] unavailable:not-aria-busy:text-[var(--sec-fg-disabled)] unavailable:not-aria-busy:shadow-none",
        // SyncAI Component Library › Button › Variant=Ghost
        // Figma — light: 8:165/171/177/183/192 · dark: 8:303/309/315/321/330
        // Colours live in CSS vars so `dark:` wins on specificity (0,2,0) instead of
        // relying on the order Tailwind happens to emit `dark:active:*` vs `active:*`.
        ghost:
          "[--ghost-fg:var(--brand-active)] [--ghost-fg-active:var(--brand-btn-to)] [--ghost-bg-hover:color-mix(in_srgb,var(--brand-active)_10%,transparent)] [--ghost-bg-active:color-mix(in_srgb,var(--brand-active)_15%,transparent)] " +
          "dark:[--ghost-fg:#FFFFFF] dark:[--ghost-fg-active:#FFFFFF] dark:[--ghost-bg-hover:rgba(241,223,255,0.1)] dark:[--ghost-bg-active:rgba(241,223,255,0.15)] " +
          "text-[var(--ghost-fg)] " +
          "hover:bg-[var(--ghost-bg-hover)] active:bg-[var(--ghost-bg-active)] active:text-[var(--ghost-fg-active)] " +
          "dark:focus-visible:ring-[color-mix(in_srgb,var(--brand-glow)_50%,transparent)] dark:focus-visible:not-active:bg-[rgba(241,223,255,0.06)] " +
          "unavailable:not-aria-busy:bg-transparent unavailable:not-aria-busy:text-(--text-disabled)",
        // SyncAI Component Library › Button › Variant=Link
        // Figma — light: 8:238/244/250/258/265 · dark: 8:376/382/388/396/403
        // The two modes diverge here (light shifts hue, dark shifts white's
        // opacity), so colours and opacities go through CSS vars and `dark:` wins
        // on specificity rather than on Tailwind's emit order.
        // Dark focus ring: the file paints rgba(157,149,209,0.5) on a layer that
        // itself sits at 67% opacity, hence the composited 0.335.
        link:
          "[--link-fg:var(--brand-active)] [--link-fg-active:var(--brand-btn-to)] [--link-opacity:1] [--link-opacity-hover:0.8] [--link-opacity-active:1] " +
          "dark:[--link-fg:#FFFFFF] dark:[--link-fg-active:#FFFFFF] dark:[--link-opacity:0.75] dark:[--link-opacity-hover:0.95] dark:[--link-opacity-active:0.6] " +
          "text-[var(--link-fg)] opacity-[var(--link-opacity)] underline decoration-from-font [text-underline-position:from-font] " +
          "hover:not-active:opacity-[var(--link-opacity-hover)] dark:hover:not-active:drop-shadow-[0_5px_5px_color-mix(in_srgb,var(--brand-active)_8%,transparent)] " +
          "active:text-[var(--link-fg-active)] active:opacity-[var(--link-opacity-active)] " +
          "dark:focus-visible:not-active:opacity-[0.95] dark:focus-visible:ring-[color-mix(in_srgb,var(--brand-glow)_33.5%,transparent)] " +
          "unavailable:not-aria-busy:text-(--text-disabled) unavailable:not-aria-busy:no-underline",
      },
      /** 高度與左右內距。icon 是正方形，給只有圖示沒有文字的按鈕。 */
      size: {
        default: "h-10 px-5 py-2 has-[>svg]:px-4",
        // No `rounded` or `tracking` override here: Figma keeps small on the same
        // 8px radius and the same 1.1px track as the other two.
        sm: "h-8 gap-1.5 px-3 text-[12px]/[1.2] has-[>svg]:px-2.5",
        lg: "h-12 px-6 text-[16px]/[1.2] has-[>svg]:px-5",
        icon: "size-10",
      },
    },
    // Link has no box in Figma — it is a bare text link, not a sized control.
    // This lives in compoundVariants because cva emits those *after* the size
    // classes, which is what lets twMerge drop `h-10 px-5 py-2`. The
    // `has-[>svg]:` padding needs its own reset: twMerge treats a different
    // modifier as a different class, and `&:has(>svg)` outranks `p-0` anyway.
    compoundVariants: [
      { variant: "link", class: "h-auto rounded-xs p-0 has-[>svg]:p-0" },
    ],
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** 把樣式套到唯一的子元素上，而不是自己渲染一個 <button> —— 包 Link 或 a 的時候用。 */
  asChild?: boolean;
  /** 換成旋轉圖示並擋下點擊。按鈕本身不會變 disabled，所以仍然聚焦得到、讀得出來。 */
  loading?: boolean;
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, className }));

  if (asChild) {
    return (
      <SlotPrimitive.Root
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={classes}
        aria-busy={loading || undefined}
        aria-disabled={disabled || loading || undefined}
        {...props}
      >
        {/* Slottable lets us inject the spinner alongside the child element
            that Slot clones onto (e.g. an <a>), instead of Slot requiring a
            single child. */}
        <SlotPrimitive.Slottable>{children}</SlotPrimitive.Slottable>
        {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
      </SlotPrimitive.Root>
    );
  }

  return (
    <button
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
