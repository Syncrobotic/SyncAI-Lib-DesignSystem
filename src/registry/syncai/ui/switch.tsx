import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent bg-muted shadow-e1 outline-none transition-[background-color,box-shadow] duration-200 ease-out",
        "hover:brightness-95",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "disabled:cursor-not-allowed disabled:opacity-30 disabled:saturate-50",
        "data-[state=checked]:border-transparent data-[state=checked]:bg-primary data-[state=checked]:bg-[image:var(--btn-gradient-primary)] data-[state=checked]:shadow-[var(--btn-glow-primary)]",
        "aria-invalid:data-[state=unchecked]:bg-destructive/10",
        "aria-invalid:data-[state=checked]:bg-destructive aria-invalid:data-[state=checked]:bg-none aria-invalid:data-[state=checked]:shadow-[var(--btn-glow-destructive)]",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-5 translate-x-0.5 rounded-full bg-gradient-to-b from-white to-[#e8e8e8] shadow-[0_2px_4px_0_rgba(0,0,0,0.2),inset_0_0.5px_0.5px_0_rgba(255,255,255,0.9)] transition-transform duration-200 ease-out data-[state=checked]:translate-x-[22px]"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
