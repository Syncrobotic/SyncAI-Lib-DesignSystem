import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-bold uppercase tracking-[0.1em] cursor-pointer transition-[color,background-color,border-color,box-shadow,filter] duration-200 ease-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:border-destructive aria-invalid:ring-destructive/20",
  {
    variants: {
      variant: {
        default:
          "border border-primary/30 bg-primary bg-[image:var(--btn-gradient-primary)] text-primary-foreground shadow-[var(--btn-glow-primary)] hover:brightness-110",
        destructive:
          "border border-destructive/30 bg-destructive bg-[image:var(--btn-gradient-destructive)] text-destructive-foreground shadow-[var(--btn-glow-destructive)] hover:brightness-110",
        outline: "border bg-background shadow-e1 hover:bg-accent hover:text-accent-foreground",
        secondary: "border border-primary/20 bg-primary/5 text-primary backdrop-blur-sm hover:bg-primary/10",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2 has-[>svg]:px-4",
        sm: "h-8 rounded gap-1.5 px-3 tracking-[0.06em] has-[>svg]:px-2.5",
        lg: "h-12 px-6 has-[>svg]:px-5",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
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
