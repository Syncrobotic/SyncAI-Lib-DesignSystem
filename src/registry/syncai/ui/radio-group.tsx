import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Radio
// Figma — library 20:13493, a 6-state × 2-mode matrix (Unselected, Selected,
// Disabled, Error, Hover, Focused), as consumed by website page 75:3366.
//
// The control is a single 18px circle; each state swaps border, fill and glow
// through --rd-* rather than stacking layers. Every rule is pinned to
// `data-[state=…]` and/or `aria-invalid` so it outranks the unselected
// appearance on specificity rather than on Tailwind's emit order.
//
// One departure from the file: the dark selected dot is drawn there as a fixed
// #7b6fce, which would not follow the brand tabs. --brand-tint-strong lands
// within a few channel units of it and does.

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />
  );
}

function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "peer relative flex size-[18px] shrink-0 items-center justify-center rounded-full border",
        "outline-none transition-[color,box-shadow,border-color,background-color] duration-200 ease-out",
        "focus-visible:ring-[3px] focus-visible:ring-[color:var(--rd-focus-ring)]",
        // Unselected — guarded against the error state so the two never tie.
        "data-[state=unchecked]:not-aria-invalid:border-[color:var(--rd-border)]",
        "data-[state=unchecked]:not-aria-invalid:bg-[var(--rd-bg)]",
        "data-[state=unchecked]:not-aria-invalid:shadow-[var(--rd-shadow)]",
        // Hover takes the brand ring and a tint, on either state.
        "not-disabled:not-aria-invalid:hover:border-[color:var(--rd-hover-border)]",
        "not-disabled:not-aria-invalid:hover:bg-[var(--rd-hover-bg)]",
        "not-disabled:not-aria-invalid:hover:shadow-[var(--rd-hover-shadow)]",
        // Selected.
        "data-[state=checked]:not-aria-invalid:border-[color:var(--rd-checked-border)]",
        "data-[state=checked]:not-aria-invalid:shadow-[var(--rd-checked-shadow)]",
        // Error. The dot reads --rd-dot, so redirecting the property here
        // recolours it through inheritance rather than reaching into the
        // indicator from outside.
        "aria-invalid:border-[color:var(--rd-error-border)] aria-invalid:bg-[var(--rd-error-bg)]",
        "aria-invalid:[--rd-dot:var(--rd-error-border)]",
        "aria-invalid:[--rd-dot-shadow:var(--rd-error-dot-shadow)]",
        // 同 Checkbox：選中又停用的圓點走灰實心，不留品牌紫。
        "unavailable:cursor-not-allowed unavailable:border-transparent unavailable:bg-(--fill-disabled)",
        "unavailable:[--rd-dot:var(--text-disabled)] unavailable:[--rd-dot-shadow:none]",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex items-center justify-center"
      >
        <span
          className="size-2 rounded-full bg-[color:var(--rd-dot)] shadow-[var(--rd-dot-shadow)]"
          aria-hidden="true"
        />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
