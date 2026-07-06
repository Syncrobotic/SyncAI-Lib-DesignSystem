import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const inputVariants = cva(
  "flex w-full min-w-0 rounded-md border border-input bg-background text-foreground shadow-e1 outline-none transition-[color,box-shadow,border-color] duration-200 ease-out placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20",
  {
    variants: {
      inputSize: {
        default: "h-10 px-3.5 py-2 text-sm",
        sm: "h-8 rounded px-3 text-xs",
        lg: "h-12 px-4 text-base",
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
        "h-auto min-h-25 resize-none py-3.5 leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

export { Input, Textarea, inputVariants };
