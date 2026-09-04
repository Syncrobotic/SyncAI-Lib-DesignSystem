"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

type SliderSize = "default" | "sm";

const trackSizeClasses: Record<SliderSize, string> = {
  default: "data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5",
  sm: "data-[orientation=horizontal]:h-1 data-[orientation=vertical]:w-1",
};

const thumbSizeClasses: Record<SliderSize, string> = {
  default: "size-[18px]",
  sm: "size-3.5",
};

type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  size?: SliderSize;
};

function Slider({ className, size = "default", defaultValue, value, min = 0, max = 100, ...props }: SliderProps) {
  const values = React.useMemo(() => {
    if (Array.isArray(value)) return value;
    if (Array.isArray(defaultValue)) return defaultValue;
    return [min];
  }, [value, defaultValue, min]);

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "group relative flex w-full touch-none items-center select-none",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        "data-[disabled]:opacity-40",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          "relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
          "group-aria-invalid:bg-destructive/10",
          trackSizeClasses[size],
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={cn(
            "absolute rounded-full bg-gradient-to-r from-[#7b68ee] to-primary shadow-[0_0_15px_0_color-mix(in_srgb,var(--brand-active)_30%,transparent)]",
            "group-aria-invalid:from-destructive group-aria-invalid:to-destructive group-aria-invalid:shadow-none",
            "data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
          )}
        />
      </SliderPrimitive.Track>
      {values.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          className={cn(
            "block shrink-0 rounded-full bg-[image:var(--btn-gradient-primary)] shadow-[var(--btn-glow-primary),inset_0_2px_4px_0_rgba(255,255,255,0.3)] outline-none transition-shadow duration-150",
            "hover:shadow-[0_0_25px_0_color-mix(in_srgb,var(--brand-active)_60%,transparent),inset_0_2px_4px_0_rgba(255,255,255,0.3)]",
            "focus-visible:ring-[3px] focus-visible:ring-ring/50",
            "data-[disabled]:bg-none data-[disabled]:bg-muted-foreground/60 data-[disabled]:shadow-none",
            "group-aria-invalid:bg-destructive group-aria-invalid:bg-none group-aria-invalid:shadow-[var(--btn-glow-destructive)]",
            thumbSizeClasses[size],
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
