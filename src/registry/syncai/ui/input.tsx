import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Input
// Figma — website page 59:1790 against library 14:101.
//
// The field is one surface driven by --in-*: a solid white card on light, and
// on dark a blurred gradient behind a lavender border with an inset highlight.
// The two modes do not even share horizontal padding (17 vs 21), so that is a
// token too rather than a value repeated in a dark: variant.
//
// The library draws eight states. Five of them are the field with one thing
// changed: hover and active take the border to the brand hue at full strength
// (the default only hints at it, 20% on light and 65% on dark), active also
// fills, disabled takes the system's disabled fill and text colour, and error
// goes to a 2px red border with an alert glyph at the right edge.
// Read-only is the odd one: it takes the field away and leaves the text.

const inputVariants = cva(
  [
    "flex w-full min-w-0 items-center rounded-sm border outline-none",
    "px-[var(--in-px)] font-sans text-[16px] transition-[color,box-shadow,border-color] duration-200 ease-out",
    "border-[color:var(--in-border)] bg-[color:var(--in-bg)] bg-[image:var(--in-bg-image)]",
    "backdrop-blur-[var(--in-blur)] text-[color:var(--in-fg)]",
    "shadow-[var(--in-shadow),var(--in-inset)]",
    "placeholder:text-[color:var(--in-placeholder)]",
    // The design system never uses the browser's number spinner — where a
    // stepper is wanted it draws its own, in the field's own colours.
    "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
    "selection:bg-primary selection:text-primary-foreground",
    // Hover and active, both guarded so they never fire on a field that cannot
    // be typed into or is already showing an error. Hover only moves the border;
    // active also fills, which is the one state that changes the surface.
    // Both also stand down while the field has focus, so focus keeps its own look.
    "not-disabled:not-read-only:not-aria-invalid:not-focus-visible:hover:border-[color:var(--in-hover-border)]",
    "not-disabled:not-read-only:not-aria-invalid:not-focus-visible:hover:shadow-[var(--in-hover-shadow),var(--in-inset)]",
    "not-disabled:not-read-only:not-aria-invalid:not-focus-visible:active:border-[color:var(--in-active-border)]",
    "not-disabled:not-read-only:not-aria-invalid:not-focus-visible:active:bg-[color:var(--in-active-bg)]",
    "not-disabled:not-read-only:not-aria-invalid:not-focus-visible:active:shadow-[var(--in-active-shadow),var(--in-inset)]",
    // Focus: a 2px border (the second pixel is an inset shadow, so nothing
    // shifts) inside a 2px outline at half strength.
    "focus-visible:border-[color:var(--in-focus-border)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0",
    "focus-visible:outline-[color:var(--focus-outline)]",
    "focus-visible:shadow-[var(--in-focus-shadow),var(--in-inset),inset_0_0_0_1px_var(--in-focus-border)]",
    // Disabled: --fill-disabled under --text-disabled (2681:322), no opacity.
    "disabled:cursor-not-allowed disabled:border-[color:var(--in-disabled-border)]",
    "disabled:bg-[image:none] disabled:bg-[color:var(--in-disabled-overlay)]",
    "disabled:text-[color:var(--in-disabled-fg)] disabled:shadow-none",
    // Read-only is the field with the field taken away: text on the page, no
    // border, no surface, no shadow. `not-disabled` is not optional — CSS
    // `:read-only` matches a *disabled* input too, so without it every disabled
    // field would lose the washed surface the rule above just gave it. Scoped to
    // input/textarea because every non-editable element is :read-only too, and
    // the NumberStepper and slider value box are divs wearing these classes.
    "not-disabled:not-aria-invalid:[&:is(input,textarea):read-only]:border-transparent",
    "not-disabled:not-aria-invalid:[&:is(input,textarea):read-only]:bg-transparent",
    "not-disabled:not-aria-invalid:[&:is(input,textarea):read-only]:bg-[image:none]",
    "not-disabled:not-aria-invalid:[&:is(input,textarea):read-only]:shadow-none",
    // Error outranks the rest on specificity rather than on emit order.
    "aria-invalid:border-2 aria-invalid:border-[color:var(--in-error)]",
    "aria-invalid:shadow-[var(--in-error-shadow),var(--in-inset)]",
    "aria-invalid:focus-visible:border-[color:var(--in-error)] aria-invalid:focus-visible:outline-[color:var(--in-error)]/20",
    "aria-invalid:focus-visible:shadow-[var(--in-error-shadow),var(--in-inset)]",
  ].join(" "),
  {
    variants: {
      inputSize: {
        // 40 by default; the error field's 2px border takes it to 48, which is
        // what the file draws.
        default: "h-10 leading-[1.5] aria-invalid:h-12",
        sm: "h-8 rounded-sm text-[14px]",
        lg: "h-12 text-[16px]",
      },
    },
    defaultVariants: { inputSize: "default" },
  },
);

export interface InputProps extends Omit<React.ComponentProps<"input">, "size">, VariantProps<typeof inputVariants> {}

// The error glyph is a second background layer, not an element: an <input> has
// no children, and wrapping it only while invalid would remount it and drop the
// caret mid-typing. 20px glyph, 20px from the inside of the border (2681:272).
// Input only — a Textarea has no single line to centre a glyph on.
const invalidGlyph = [
  "aria-invalid:bg-[image:var(--in-error-icon),var(--in-bg-image)] aria-invalid:bg-no-repeat",
  "aria-invalid:bg-[position:right_20px_center,0_0] aria-invalid:bg-[size:20px_20px,100%_100%]",
  "aria-invalid:pr-12",
].join(" ");

function Input({ className, inputSize = "default", type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(invalidGlyph, inputVariants({ inputSize, className }))}
      {...props}
    />
  );
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="input"
      data-input-variant="textarea"
      className={cn(
        inputVariants({ inputSize: "default" }),
        "h-auto min-h-25 resize-none py-4 leading-[1.5] aria-invalid:h-auto",
        className,
      )}
      {...props}
    />
  );
}

export { Input, Textarea, inputVariants };
