import * as React from "react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Kbd — component set 2639:135.
//
// One keyboard key, drawn exactly like Command Palette's key badge (18 high,
// radius 4, Roboto Medium 11), so it reads the same --cmd-kbd-* colours.
// Pressed tints it the brand while its shortcut runs; disabled drops the fill
// along with the control it belongs to. Chords are keys side by side, 4 apart,
// with no plus signs — that is KbdGroup.

export interface KbdProps extends React.ComponentProps<"kbd"> {
  /** The shortcut is running right now. */
  pressed?: boolean;
  /** The control this key drives is disabled. */
  disabled?: boolean;
}

function Kbd({ className, pressed = false, disabled = false, ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      data-state={disabled ? "disabled" : pressed ? "pressed" : "default"}
      className={cn(
        "inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-xs border px-1",
        "font-sans text-[11px]/[14px] font-medium whitespace-nowrap",
        "border-(--kbd-border) bg-(--kbd-bg) text-(--kbd-fg)",
        "data-[state=pressed]:border-(--kbd-pressed-border) data-[state=pressed]:bg-(--kbd-pressed-bg) data-[state=pressed]:text-(--kbd-pressed-fg)",
        "data-[state=disabled]:border-(--kbd-disabled-border) data-[state=disabled]:bg-transparent data-[state=disabled]:text-(--kbd-disabled-fg)",
        className,
      )}
      {...props}
    />
  );
}

/** A chord: keys side by side, gap 4, no plus signs. */
function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="kbd-group" className={cn("inline-flex items-center gap-1", className)} {...props} />;
}

export { Kbd, KbdGroup };
