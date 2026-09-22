"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Slider
// Figma — website page 134:2054 against library 71:622, a 10-state × 2-mode
// matrix (Default, Active, Hover, Focused, Error, Disabled, Discrete, Range,
// Floating Tooltip, Input Backup Field).
//
// Every state is expressed by redirecting a --sl-x-* property rather than by
// restating the whole shadow or background at each variant. The redirects all
// sit on one element at one specificity, so which state wins is decided by the
// order they are written in — interactive first, then error, then disabled —
// instead of by Tailwind's emit order. The leaf elements read the redirected
// property and never name a state themselves.
//
// The track is a neutral rail that only error and disabled repaint; every lit
// state moves on the thumb's glow alone. Hover is the one state that also
// touches the track, so it is the only one redirected from the root.

type SliderSize = "default" | "sm";

const trackSizeClasses: Record<SliderSize, string> = {
  default: "data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5",
  sm: "data-[orientation=horizontal]:h-1 data-[orientation=vertical]:w-1",
};

// 18px resting, growing to the 22.5px the file draws while dragging, and the
// file's own explicit radii rather than rounded-full: Tailwind v4 resolves that
// to calc(infinity * 1px), and Chrome then overflows working out the geometry
// of a shadow that has a spread — the active rim and the focus ring both do —
// which rendered those two states as octagons.
// The thumb's width is a property rather than a class, because the filled bar
// is trimmed by it and has to follow when the thumb grows. Hover is written
// before dragging, so 22.5 still wins once the pointer goes down. sm keeps the
// proportions: 14 resting, 17 hovered, 17.5 dragging.
const thumbWidthClasses: Record<SliderSize, string> = {
  default: [
    "[--sl-thumb-w:18px]",
    "hover:[--sl-thumb-w:22px]",
    "active:[--sl-thumb-w:22.5px]",
  ].join(" "),
  sm: [
    "[--sl-thumb-w:14px]",
    "hover:[--sl-thumb-w:17px]",
    "active:[--sl-thumb-w:17.5px]",
  ].join(" "),
};

type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  size?: SliderSize;
  /** Renders the discrete tick rail the file draws 4px above the track. */
  ticks?: number;
};

function Slider({
  className,
  size = "default",
  ticks,
  defaultValue,
  value,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  ...props
}: SliderProps) {
  // Only the count is read, to know how many thumbs to render and how to name
  // them, so the initial values are enough — nothing here follows the live one.
  const values = React.useMemo(() => {
    if (Array.isArray(value)) return value;
    if (Array.isArray(defaultValue)) return defaultValue;
    return [min];
  }, [value, defaultValue, min]);

  // The bar keeps the length Radix gives it, so it runs under the thumb at
  // either end. Earlier it was trimmed back to show its rounded cap, but the
  // cap only reads where the bar's end contrasts with the rail — 6.01:1 on
  // light against 1.38:1 on dark, once both ramps closed on the brand — so
  // some rows showed one and some did not. Under the thumb they all match.
  //
  // Radix puts role="slider" on the thumb, so the name has to live there too —
  // on the root it names nothing. A two-thumb range needs one name per end.
  const thumbLabel = (index: number) =>
    ariaLabel === undefined
      ? undefined
      : values.length > 1
        ? `${ariaLabel} ${index === 0 ? "minimum" : "maximum"}`
        : ariaLabel;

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
        // Resting.
        "[--sl-x-track:var(--sl-track-bg)] [--sl-x-track-ring:0_0_#0000]",
        "[--sl-x-range-img:var(--sl-range)] [--sl-x-range-col:transparent]",
        "[--sl-x-range-shadow:var(--sl-range-shadow)] [--sl-x-range-radius:12px]",
        "[--sl-x-thumb-img:var(--sl-thumb)] [--sl-x-thumb-col:transparent]",
        "[--sl-x-glow:var(--sl-thumb-shadow)] [--sl-x-ring:0_0_#0000]",
        "[--sl-x-inset:var(--sl-thumb-inset)]",
        thumbWidthClasses[size],
        // Hover — the only state that also repaints the track.
        "hover:[--sl-x-track:var(--sl-track-hover-bg)] hover:[--sl-x-track-ring:var(--sl-track-hover-ring)]",
        "hover:[--sl-x-glow:var(--sl-thumb-hover-shadow)]",
        // 71:887 draws the hover thumb as a bare gradient circle — it is the
        // one lit state that drops the white highlight.
        "hover:[--sl-x-inset:0_0_#0000]",
        // Error keeps the geometry and swaps every surface for its own red —
        // ramped like the brand's rather than flat, so the two read as the same
        // object in two colours, and keeping the thumb's white highlight for
        // the same reason.
        "aria-invalid:[--sl-x-track:var(--sl-track-error-bg)]",
        "aria-invalid:[--sl-x-range-img:var(--sl-range-error-ramp)] aria-invalid:[--sl-x-range-col:transparent]",
        "aria-invalid:[--sl-x-range-shadow:0_0_#0000] aria-invalid:[--sl-x-range-radius:999px]",
        "aria-invalid:[--sl-x-thumb-img:var(--sl-thumb-error-ramp)] aria-invalid:[--sl-x-thumb-col:transparent]",
        "aria-invalid:[--sl-x-glow:var(--sl-thumb-error-shadow)]",
        // Disabled keeps the range on the thumb's own ramp and dims the lot.
        "data-[disabled]:[--sl-x-track:var(--sl-track-disabled-bg)]",
        "data-[disabled]:[--sl-x-range-img:var(--sl-thumb)] data-[disabled]:[--sl-x-range-col:transparent]",
        "data-[disabled]:[--sl-x-range-shadow:0_0_#0000] data-[disabled]:[--sl-x-range-radius:999px]",
        "data-[disabled]:[--sl-x-thumb-img:none] data-[disabled]:[--sl-x-thumb-col:var(--sl-thumb-disabled)]",
        "data-[disabled]:[--sl-x-glow:0_0_#0000] data-[disabled]:[--sl-x-inset:0_0_#0000]",
        "data-[disabled]:opacity-[var(--sl-disabled-opacity)]",
        ticks && "pt-1",
        className,
      )}
      {...props}
    >
      {ticks ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 flex h-1 items-start justify-between px-1"
        >
          {Array.from({ length: ticks }).map((_, index) => (
            <span key={index} className="size-1 shrink-0 rounded-full bg-[color:var(--sl-tick)]" />
          ))}
        </div>
      ) : null}
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          "relative grow rounded-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
          "bg-[color:var(--sl-x-track)] shadow-[var(--sl-x-track-ring)]",
          "transition-[background-color,box-shadow] duration-150 ease-out",
          trackSizeClasses[size],
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={cn(
            "absolute rounded-[var(--sl-x-range-radius)]",
            "bg-[image:var(--sl-x-range-img)] bg-[color:var(--sl-x-range-col)] shadow-[var(--sl-x-range-shadow)]",
            "data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
          )}
        />
      </SliderPrimitive.Track>
      {values.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          aria-label={thumbLabel(index)}
          className={cn(
            "block shrink-0 outline-none",
            "bg-[image:var(--sl-x-thumb-img)] bg-[color:var(--sl-x-thumb-col)]",
            "shadow-[var(--sl-x-ring),var(--sl-x-glow),var(--sl-x-inset)]",
            "transition-[box-shadow,width,height] duration-150 ease-out",
            // Dragging — 71:879 wraps the 22.5px thumb in a 4px brand rim that
            // sits outside it, taking the whole mark to 30.5px. Measured on the
            // file: 22px of fill with a 4px ring beyond it, not a rim eating in.
            "active:[--sl-x-glow:var(--sl-thumb-active-shadow)]",
            "active:[--sl-x-ring:0_0_0_4px_var(--sl-thumb-active-ring)]",
            // Focus — 71:895 is a 2px brand stroke held 2px clear of the thumb,
            // so the surface shows through the gap: thumb 18, gap 2, ring 2.
            // That is an outline, not a shadow; a shadow cannot leave the gap.
            "focus-visible:[--sl-x-glow:var(--sl-thumb-focus-shadow)]",
            "focus-visible:[outline:2px_solid_var(--sl-thumb-focus-border)] focus-visible:outline-offset-2",
            "data-[disabled]:cursor-not-allowed",
            // calc() rather than a bare var(): Tailwind cannot tell that a lone
            // var() is a length in size-*, and emits nothing for it.
            "size-[calc(var(--sl-thumb-w))] rounded-[calc(var(--sl-thumb-w)/2)]",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
