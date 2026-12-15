import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

const chipVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-full font-sans text-sm leading-[1.2] font-bold transition-colors outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline) [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        // --brand-active，不是 --brand-syncrobotic：這顆是「主要」籌碼，
        // 在哪個品牌底下就該是那個品牌的色。Syncrobotic 的 --brand-active
        // 就是 --brand-syncrobotic，所以那一檔外觀不變。
        primary: "bg-(--brand-active) text-white",
        // Soft tone — tinted background, colored text. Colors come from CSS
        // custom properties scoped per :root/.dark/.light (see globals.css)
        // rather than Tailwind's `dark:` variant: `dark:` matches *any*
        // `.dark` ancestor (including a globally dark <html>), which would
        // leak dark colors into a docs page's forced-light preview panel.
        secondary: "bg-(--chip-secondary-bg) text-(--chip-secondary-fg)",
        // 語意色走 chip 自己的 token，不是全站的 --semantic-*：Figma
        // （235:1463 Semantic Indicators）的 error 比系統的 #c0392b 悶一階，
        // 而且這三顆在深色面板上用的是同一組值，不跟著翻成亮色系。
        success: "bg-(--chip-success-bg) text-white",
        error: "bg-(--chip-error-bg) text-white",
        info: "bg-(--chip-info-bg) text-white",
      },
      size: {
        lg: "h-10 px-4",
        md: "h-8 px-3",
        sm: "h-6 px-2 text-xs",
      },
      selected: {
        true: "",
        false: "",
      },
      interactive: {
        true: "cursor-pointer",
        false: "",
      },
    },
    compoundVariants: [
      // Figma — Primary 235:1599/243:372/243:448, Secondary 235:1602/243:375/243:451
      // (light) and 235:1534/243:366, 235:1537/243:369/243:445 (dark). Both modes
      // carry the same treatment, so no `dark:` split is needed.
      //
      // Filled chips lighten under the cursor with a 20% white wash and dim their
      // label on press; the tinted Secondary instead ramps its own alpha .1 -> .2 ->
      // .3. `not-active` keeps hover from tying with active on the same property.
      {
        variant: ["primary", "success", "error", "info"],
        interactive: true,
        className:
          "hover:not-active:bg-[image:linear-gradient(rgba(255,255,255,0.2),rgba(255,255,255,0.2))] active:text-white/70",
      },
      {
        variant: "secondary",
        selected: false,
        interactive: true,
        className:
          "hover:not-active:bg-(--chip-secondary-bg-hover) active:bg-(--chip-secondary-bg-active) active:text-(--chip-secondary-fg-active)",
      },
      // A selected/toggled secondary chip flips to a filled look so the
      // active state reads clearly against the neutral, unselected chips.
      { variant: "secondary", selected: true, className: "bg-(--brand-active) text-white" },
      // ...and once filled, it takes the filled interaction treatment.
      {
        variant: "secondary",
        selected: true,
        interactive: true,
        className:
          "hover:not-active:bg-[image:linear-gradient(rgba(255,255,255,0.2),rgba(255,255,255,0.2))] active:text-white/70",
      },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ChipProps
  extends Omit<React.ComponentProps<"span">, "onClick">,
    VariantProps<typeof chipVariants> {
  /** Controlled toggled/selected state. Presence of this prop (even `false`) makes the chip interactive. */
  selected?: boolean;
  /** Disables interaction (click, keyboard activation and dismiss). */
  disabled?: boolean;
  /** Shows a trailing dismiss (×) control; called when it's activated. */
  onDismiss?: (event: React.SyntheticEvent) => void;
  /** Accessible label for the dismiss control. Defaults to Traditional Chinese "移除". */
  dismissLabel?: string;
  onClick?: React.MouseEventHandler<HTMLSpanElement>;
}

function Chip({
  className,
  variant = "primary",
  size = "md",
  selected,
  disabled = false,
  onDismiss,
  onClick,
  onKeyDown,
  dismissLabel = "移除",
  tabIndex,
  children,
  ...props
}: ChipProps) {
  const interactive = Boolean(onClick) || selected !== undefined;

  function handleKeyDown(event: React.KeyboardEvent<HTMLSpanElement>) {
    onKeyDown?.(event);
    if (!interactive || disabled || event.defaultPrevented) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.(event as unknown as React.MouseEvent<HTMLSpanElement>);
    }
  }

  return (
    <span
      data-slot="chip"
      data-variant={variant}
      data-size={size}
      data-selected={interactive ? Boolean(selected) : undefined}
      data-disabled={disabled || undefined}
      role={interactive ? "button" : undefined}
      aria-pressed={selected !== undefined ? selected : undefined}
      aria-disabled={interactive && disabled ? true : undefined}
      tabIndex={interactive ? (disabled ? -1 : (tabIndex ?? 0)) : tabIndex}
      onClick={interactive && !disabled ? onClick : undefined}
      onKeyDown={interactive ? handleKeyDown : onKeyDown}
      className={cn(
        chipVariants({ variant, size, selected: Boolean(selected), interactive }),
        disabled && "pointer-events-none opacity-50",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      {onDismiss ? (
        <button
          type="button"
          data-slot="chip-dismiss"
          aria-label={dismissLabel}
          disabled={disabled}
          onClick={(event) => {
            event.stopPropagation();
            onDismiss(event);
          }}
          className="-mr-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-current/0 transition-colors not-disabled:hover:bg-current/15 focus-visible:bg-current/15 disabled:cursor-not-allowed"
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      ) : null}
    </span>
  );
}

export { Chip, chipVariants };
