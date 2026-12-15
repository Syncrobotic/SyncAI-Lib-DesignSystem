import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Checkbox
// Figma — component set 31:964 (7 states × light/dark), as consumed by the
// website page 75:3025.
//
// The 20px box is a single element: its border, translucent overlay and inset
// highlight all come from --cb-* tokens, so moving between states swaps values
// rather than stacking different layers. Focus is drawn with `outline` instead
// of a ring so it never competes with the box-shadow chain the states own —
// Figma's focus ring is 2px at a 3px offset, which `outline-offset` reproduces
// exactly while following the 8px corner.
//
// Every state rule is pinned to `data-[state=…]` and/or `aria-invalid` so it
// outranks the unchecked appearance on specificity rather than on Tailwind's
// emit order, which is not something a class list can control.
//
// Two points depart from the file, both noted deliberately:
//  - Figma's "Hover" cell is pixel-identical to "Unchecked" in both modes, so
//    there is no value to match. The border moves to the indeterminate purple
//    on hover, which is the lightest affordance consistent with the set.
//  - Figma's "Disabled" cell replaces the indicator with a padlock. That is
//    reproduced, but only for a disabled *unchecked* box — the file has no
//    disabled+checked cell, and hiding a checkmark behind a lock would lose
//    the control's actual value.

const checkboxClasses = cn(
  "peer group relative flex size-5 shrink-0 items-center justify-center rounded-sm border",
  "backdrop-blur-[2px] outline-2 outline-offset-[3px] outline-transparent",
  "transition-[color,background-color,border-color,box-shadow,outline-color] duration-200 ease-out",
  "focus-visible:outline-[color:var(--cb-ring)]",
  "unavailable:cursor-not-allowed",
  // 未勾選：底換成 fill/disabled，留一圈淡框（Figma 31:981），陰影收掉。
  "unavailable:data-[state=unchecked]:border-(--cb-disabled-border) unavailable:data-[state=unchecked]:bg-(--fill-disabled) unavailable:data-[state=unchecked]:shadow-none",
  // 已勾選／不確定：灰色實心，不是品牌紫 —— 停用的勾選框若留著品牌色，看起來
  // 像是還可以按。勾本身改吃 fill/disabled，在灰底上才讀得出來。
  "unavailable:data-[state=checked]:border-transparent unavailable:data-[state=checked]:bg-(--text-disabled) unavailable:data-[state=checked]:text-(--fill-disabled) unavailable:data-[state=checked]:shadow-none",
  "unavailable:data-[state=indeterminate]:border-transparent unavailable:data-[state=indeterminate]:bg-(--text-disabled) unavailable:data-[state=indeterminate]:text-(--fill-disabled) unavailable:data-[state=indeterminate]:shadow-none",
  // Unchecked — guarded against the error state so the two never tie.
  "data-[state=unchecked]:not-aria-invalid:border-[color:var(--cb-border)]",
  "data-[state=unchecked]:not-aria-invalid:bg-[var(--cb-overlay)]",
  "data-[state=unchecked]:not-aria-invalid:shadow-[var(--cb-shadow),var(--cb-inset)]",
  "data-[state=unchecked]:not-aria-invalid:not-disabled:hover:border-[color:var(--cb-indet-border)]",
  // Checked.
  "data-[state=checked]:border-transparent data-[state=checked]:bg-[var(--cb-checked-bg)]",
  "data-[state=checked]:text-[color:var(--cb-checked-fg)]",
  "data-[state=checked]:shadow-[var(--cb-checked-shadow),var(--cb-checked-inset)]",
  // Indeterminate keeps the unchecked drop shadow but takes the brand border.
  "data-[state=indeterminate]:border-[color:var(--cb-indet-border)]",
  "data-[state=indeterminate]:bg-[var(--cb-indet-overlay)]",
  "data-[state=indeterminate]:text-[color:var(--cb-indet-fg)]",
  "data-[state=indeterminate]:shadow-[var(--cb-shadow),var(--cb-indet-inset)]",
  // Error. The border applies in any state; the tinted fill and centre dot are
  // the unchecked cell the file actually specifies.
  "aria-invalid:border-2 aria-invalid:border-[color:var(--cb-error-border)]",
  "data-[state=unchecked]:aria-invalid:bg-[var(--cb-error-bg)]",
  "data-[state=unchecked]:aria-invalid:shadow-[0_0_#0000]",
  "data-[state=unchecked]:aria-invalid:after:size-1.5 data-[state=unchecked]:aria-invalid:after:rounded-full",
  "data-[state=unchecked]:aria-invalid:after:bg-[var(--cb-error-dot)]",
  "data-[state=unchecked]:aria-invalid:after:shadow-[var(--cb-error-dot-shadow)]",
  "data-[state=unchecked]:aria-invalid:after:content-['']",
);

/** Figma draws the indicators on a 14px box with a 2.04px round stroke — heavier
 *  than the icon set's default, so the paths are inlined rather than imported.
 *
 *  The stroke draws itself in over the same 200ms the fill fades on. Mounting
 *  the glyph outright put a white tick on a still-transparent box for the
 *  first frames (and pulled it before the fill left on the way out), which on
 *  a select-all read as the tick lagging behind. */
const drawClass =
  "[stroke-dasharray:1_2] [stroke-dashoffset:1.05] transition-[stroke-dashoffset] duration-200 ease-out motion-reduce:transition-none";
function CheckGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className={cn("size-3.5", className)}>
      <path
        d="M2.91667 7L5.83333 9.91667L11.6667 4.08333"
        pathLength={1}
        className={cn(drawClass, "group-data-[state=checked]:[stroke-dashoffset:0]")}
        stroke="currentColor"
        strokeWidth={2.04167}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MinusGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className={cn("size-3.5", className)}>
      <path
        d="M3.5 7H10.5"
        pathLength={1}
        className={cn(drawClass, "group-data-[state=indeterminate]:[stroke-dashoffset:0]")}
        stroke="currentColor"
        strokeWidth={2.04167}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The padlock Figma shows in the Disabled cell — 8×10.5, filled, not stroked. */
function LockGlyph() {
  return (
    <svg
      viewBox="0 0 8 10.5"
      fill="none"
      aria-hidden="true"
      className="h-[10.5px] w-2 text-[color:var(--cb-lock-fg)]"
    >
      <path
        d="M1 10.5C0.725 10.5 0.489583 10.4021 0.29375 10.2063C0.0979166 10.0104 0 9.775 0 9.5V4.5C0 4.225 0.0979166 3.98958 0.29375 3.79375C0.489583 3.59792 0.725 3.5 1 3.5H1.5V2.5C1.5 1.80833 1.74375 1.21875 2.23125 0.73125C2.71875 0.24375 3.30833 0 4 0C4.69167 0 5.28125 0.24375 5.76875 0.73125C6.25625 1.21875 6.5 1.80833 6.5 2.5V3.5H7C7.275 3.5 7.51042 3.59792 7.70625 3.79375C7.90208 3.98958 8 4.225 8 4.5V9.5C8 9.775 7.90208 10.0104 7.70625 10.2063C7.51042 10.4021 7.275 10.5 7 10.5H1M1 9.5H7V4.5H1V9.5M4 8C4.275 8 4.51042 7.90208 4.70625 7.70625C4.90208 7.51042 5 7.275 5 7C5 6.725 4.90208 6.48958 4.70625 6.29375C4.51042 6.09792 4.275 6 4 6C3.725 6 3.48958 6.09792 3.29375 6.29375C3.09792 6.48958 3 6.725 3 7C3 7.275 3.09792 7.51042 3.29375 7.70625C3.48958 7.90208 3.725 8 4 8M2.5 3.5H5.5V2.5C5.5 2.08333 5.35417 1.72917 5.0625 1.4375C4.77083 1.14583 4.41667 1 4 1C3.58333 1 3.22917 1.14583 2.9375 1.4375C2.64583 1.72917 2.5 2.08333 2.5 2.5V3.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  // A disabled box cannot change state, so its props are the whole story —
  // no need to read `data-state` back out of the DOM to place the padlock.
  const showLock =
    props.disabled === true && (props.checked ?? props.defaultChecked ?? false) === false;

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(checkboxClasses, className)}
      {...props}
    >
      {showLock && <LockGlyph />}
      {/* Always mounted, so the glyphs can draw out as well as in — and laid
          over the box rather than in its flow, so an empty one doesn't shove
          the padlock or the error dot off centre. */}
      <CheckboxPrimitive.Indicator
        forceMount
        data-slot="checkbox-indicator"
        className="absolute inset-0 flex items-center justify-center text-current"
      >
        <CheckGlyph />
        <MinusGlyph className="absolute" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
