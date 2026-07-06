import * as React from "react";
import { Check, Minus } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group relative flex size-5 shrink-0 items-center justify-center rounded-[8px] border border-input bg-background shadow-e1 outline-none transition-[color,box-shadow,border-color,background-color] duration-200 ease-out",
        "hover:border-ring/50",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "disabled:cursor-not-allowed disabled:opacity-30",
        "data-[state=checked]:border-transparent data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=checked]:shadow-[0_4px_6px_-1px_rgba(83,71,168,0.3)]",
        "data-[state=indeterminate]:border-primary data-[state=indeterminate]:text-primary",
        "aria-invalid:border-2 aria-invalid:border-destructive aria-invalid:bg-destructive/5",
        "data-[state=unchecked]:aria-invalid:after:size-1.5 data-[state=unchecked]:aria-invalid:after:rounded-full data-[state=unchecked]:aria-invalid:after:bg-destructive data-[state=unchecked]:aria-invalid:after:content-['']",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current"
      >
        <Check className="size-3.5 group-data-[state=indeterminate]:hidden" aria-hidden="true" />
        <Minus className="absolute size-3.5 hidden group-data-[state=indeterminate]:block" aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
