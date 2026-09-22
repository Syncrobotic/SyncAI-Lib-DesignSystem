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
// Disabled and error are the file's own two departures from the default field:
// disabled swaps the border and lays a wash over the surface, error goes to a
// 2px red border and — on dark — trades the inset for a brand-coloured glow.

const inputVariants = cva(
  [
    "flex w-full min-w-0 items-center rounded-[8px] border outline-none",
    "px-[var(--in-px)] font-sans text-[16px] transition-[color,box-shadow,border-color] duration-200 ease-out",
    "border-[color:var(--in-border)] bg-[color:var(--in-bg)] bg-[image:var(--in-bg-image)]",
    "backdrop-blur-[var(--in-blur)] text-[color:var(--in-fg)]",
    "shadow-[var(--in-shadow),var(--in-inset)]",
    "placeholder:text-[color:var(--in-placeholder)]",
    // The design system never uses the browser's number spinner — where a
    // stepper is wanted it draws its own, in the field's own colours.
    "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
    "selection:bg-primary selection:text-primary-foreground",
    "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
    // Disabled: the file keeps the text legible and washes the surface instead.
    "disabled:cursor-not-allowed disabled:border-[color:var(--in-disabled-border)]",
    "disabled:bg-[image:none] disabled:bg-[color:var(--in-disabled-overlay)]",
    "disabled:text-[color:var(--in-disabled-fg)] disabled:shadow-none",
    // Error outranks the rest on specificity rather than on emit order.
    "aria-invalid:border-2 aria-invalid:border-[color:var(--in-error)]",
    "aria-invalid:shadow-[var(--in-error-shadow),var(--in-inset)]",
    "aria-invalid:focus-visible:border-[color:var(--in-error)] aria-invalid:focus-visible:ring-[color:var(--in-error)]/20",
  ].join(" "),
  {
    variants: {
      inputSize: {
        // 40 by default; the error field's 2px border takes it to 48, which is
        // what the file draws.
        default: "h-10 leading-[24px] aria-invalid:h-12",
        sm: "h-8 rounded-[6px] text-[14px]",
        lg: "h-12 text-[16px]",
      },
    },
    defaultVariants: { inputSize: "default" },
  },
);

export interface InputProps extends Omit<React.ComponentProps<"input">, "size">, VariantProps<typeof inputVariants> {}

function Input({ className, inputSize = "default", type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ inputSize, className }))}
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
        "h-auto min-h-25 resize-none py-[14px] leading-[24px] aria-invalid:h-auto",
        className,
      )}
      {...props}
    />
  );
}

export { Input, Textarea, inputVariants };
