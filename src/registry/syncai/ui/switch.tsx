import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Switch
// Figma — website page 124:3649 against library 62:238, a 6-state × 2-mode ×
// on/off matrix.
//
// Two surfaces: a 48×24 rail and a 20×20 thumb inset 2px, each with its own
// fill, drop and inner light. Which of them a state shows is decided by
// redirecting a --sw-x-* property on the root rather than by restating the
// whole shadow at each variant — the redirects sit on one element at one
// specificity, so precedence is the order they are written in (on, then focus,
// then error, then disabled) instead of Tailwind's emit order. The rail and
// thumb read the redirected property and never name a state themselves.
//
// The thumb carries the file's specular dot as a second background layer over
// its ramp; see --sw-thumb-spec.

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer relative inline-flex h-6 w-12 shrink-0 items-center rounded-full outline-none",
        // The rail's own crossfade is longer and even at both ends, so the
        // colour is still arriving as the thumb settles.
        // scale, not transform: Tailwind v4's scale-* sets the scale property,
        // so a transform transition never reaches it.
        "transition-[background-color,box-shadow,filter,opacity,scale] duration-300",
        "ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none",
        // Resting is off.
        "[--sw-x-track-img:none] [--sw-x-track-col:var(--sw-track-off)]",
        "[--sw-x-track-shadow:var(--sw-track-off-inset)]",
        "[--sw-x-thumb-img:var(--sw-thumb-spec),var(--sw-thumb-off)]",
        "[--sw-x-thumb-shadow:var(--sw-thumb-off-shadow),var(--sw-thumb-off-inset)]",
        "[--sw-x-ring:0_0_#0000]",
        // On.
        "data-[state=checked]:[--sw-x-track-img:var(--sw-track-on)]",
        "data-[state=checked]:[--sw-x-track-col:transparent]",
        "data-[state=checked]:[--sw-x-track-shadow:var(--sw-track-on-glow),var(--sw-track-on-inset)]",
        "data-[state=checked]:[--sw-x-thumb-img:var(--sw-thumb-spec),var(--sw-thumb-on)]",
        "data-[state=checked]:[--sw-x-thumb-shadow:var(--sw-thumb-on-shadow),var(--sw-thumb-on-inset)]",
        // Hover widens the drop; it is the only state that leaves the fill be.
        "not-disabled:hover:[--sw-x-track-shadow:var(--sw-track-off-hover),var(--sw-track-off-inset)]",
        "not-disabled:hover:data-[state=checked]:[--sw-x-track-shadow:var(--sw-track-on-glow-hover),var(--sw-track-on-inset)]",
        // Focus rides its own slot in the shadow list, so it survives the
        // states below, which set the rest of it.
        "focus-visible:[--sw-x-ring:var(--sw-focus-ring)]",
        // Error repaints the on rail flat and keeps its inner light.
        "aria-invalid:data-[state=checked]:[--sw-x-track-img:none]",
        "aria-invalid:data-[state=checked]:[--sw-x-track-col:var(--sw-track-error)]",
        "aria-invalid:data-[state=checked]:[--sw-x-track-shadow:var(--sw-track-error-glow),var(--sw-track-on-inset)]",
        // Disabled dims, and on light washes the colour out with it.
        // 停用不靠透明度也不靠濾鏡：軌道直接換色票。關著是 fill/disabled，
        // 開著是 text/disabled 的灰實心 —— 開著又停用若留品牌紫，會像還能切換。
        "unavailable:cursor-not-allowed",
        "unavailable:[--sw-x-track-img:none] unavailable:[--sw-x-track-shadow:none]",
        "unavailable:data-[state=unchecked]:[--sw-x-track-col:var(--fill-disabled)]",
        "unavailable:data-[state=checked]:[--sw-x-track-col:var(--text-disabled)]",
        // Pressing sinks the whole control, which is how 62:428 draws Active.
        // Snappier than the toggle, so the press reads as its own gesture.
        "not-disabled:active:scale-95 not-disabled:active:duration-100",
        "bg-[image:var(--sw-x-track-img)] bg-[color:var(--sw-x-track-col)]",
        "shadow-[var(--sw-x-ring),var(--sw-x-track-shadow)]",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-5 translate-x-0.5 rounded-full",
          "bg-[image:var(--sw-x-thumb-img)] shadow-[var(--sw-x-thumb-shadow)]",
          // A little overshoot is what stops the throw reading as a jump, and
          // the thumb has exactly 2px of rail to spare at either end to absorb
          // it. Measured: 1.56 on the second control point carried 2.33px past
          // and put the thumb 0.33 outside the track, so it is 1.45 here.
          // translate, not transform, for the same reason as the root's scale —
          // translate-x-* sets the translate property in Tailwind v4, so the
          // throw was never being animated at all.
          "transition-[translate,background-image,box-shadow] duration-300",
          "ease-[cubic-bezier(0.34,1.45,0.64,1)] motion-reduce:transition-none",
          // 48 - 20 - 2 leaves the thumb 2px clear at the far end as well.
          "data-[state=checked]:translate-x-[26px]",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
