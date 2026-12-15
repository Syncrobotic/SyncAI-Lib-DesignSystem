"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { menuItemClass, menuSurfaceClass } from "@/registry/syncai/ui/menu";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Popover — the system's origin-anchored, focus-scoped micro-surface. Follows
 * the Figma "Popover" spec (node 166:5690): when a user clicks a specific
 * element, a small panel floats in place around it to surface supplementary
 * information or a dedicated set of actions, without interrupting the user's
 * primary workflow. As a context-relative container, Popover keeps to
 * trigger-in-place, focus-scoped, dismiss-on-outside-click behavior, making
 * it well suited to secondary forms or settings that don't warrant a full
 * Dialog.
 *
 * Built on Radix `Popover` (unified `radix-ui` package) for focus handling,
 * dismiss-on-outside-interaction, and portal rendering. Colors come from the
 * shared --popover/--popover-foreground/--border tokens, so PopoverContent
 * automatically follows the docs' forced `.light`/`.dark` scoping without any
 * `dark:` variants — as long as it stays inside that scope (Radix portals to
 * `document.body` by default; pass `container` to keep content inside a
 * themed ancestor when needed).
 * ------------------------------------------------------------------------- */

function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverAnchor({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

function PopoverPortal({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Portal>) {
  return <PopoverPrimitive.Portal data-slot="popover-portal" {...props} />;
}

function PopoverClose({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Close>) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

export interface PopoverContentProps extends React.ComponentProps<typeof PopoverPrimitive.Content> {
  /** Portal mount node for the popover surface (defaults to `document.body`). */
  container?: HTMLElement | null;
  /** Renders a small triangle pointing back at the trigger. */
  showArrow?: boolean;
}

/**
 * 這塊面板被 Radix 渲染成 `role="dialog"`，而 dialog 一定要有名字 —— 給
 * `aria-label`，或用 `aria-labelledby` 指向面板裡的標題。面板裝什麼只有呼叫端
 * 知道，所以這裡不給預設；不給名字的話，輔助技術只會念出「對話方塊」。
 */
function PopoverContent({
  className,
  align = "center",
  side = "bottom",
  sideOffset = 8,
  container,
  showArrow = false,
  children,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPortal container={container}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        side={side}
        sideOffset={sideOffset}
        className={cn(
          // The panel is Menu's panel: the same padding,
          // hairline, blur and drop, imported rather than restated so the two
          // cannot drift the way Menu and Dropdown once did.
          menuSurfaceClass,
          // Figma Popover 100:517 rounds to 16; the shadow is Menu's.
          "z-50 w-64 rounded-lg font-sans outline-none",
          // It grows out of the corner nearest the trigger rather than out of
          // its own middle — Radix publishes that origin, and using it is what
          // makes the panel look like it came from the button.
          "origin-(--radix-popover-content-transform-origin)",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-200 data-[state=open]:[animation-timing-function:var(--easing-decelerate)]",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-150 data-[state=closed]:[animation-timing-function:var(--easing-accelerate)]",
          "data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1",
          "motion-reduce:animate-none",
          className,
        )}
        {...props}
      >
        {children}
        {showArrow ? (
          <PopoverPrimitive.Arrow
            data-slot="popover-arrow"
            className="fill-(--menu-surface-bg) stroke-(--menu-surface-border)"
            width={14}
            height={7}
            strokeWidth={1}
          />
        ) : null}
      </PopoverPrimitive.Content>
    </PopoverPortal>
  );
}

/**
 * 166:5780 — a row in an action popover: a 14 glyph, 12 of gap, 14/20 of
 * label, on a 4 radius. `destructive` swaps the hue for the one the file gives
 * 刪除.
 */
export interface PopoverItemProps extends React.ComponentProps<"button"> {
  destructive?: boolean;
  /** Marks the row as the selected one, the way MenuItem's `active` does. */
  active?: boolean;
}

function PopoverItem({ className, destructive, active, ...props }: PopoverItemProps) {
  return (
    <button
      type="button"
      data-slot="popover-item"
      data-destructive={destructive || undefined}
      data-state={active ? "active" : undefined}
      className={cn(
        // Every row is a MenuItem — geometry, states and tokens all come from
        // the string Menu exports, so a row reads the same whichever panel it
        // was opened in.
        menuItemClass,
        "text-left font-sans transition-colors duration-150 ease-out",
        // The glyph takes the row's colour, as MenuItem's does — nothing here
        // sets it. What stays the popover's own is 刪除's hue: the file's red
        // rather than the muted --destructive MenuItem's destructive rows wear.
        destructive &&
          "text-(--pop-destructive-fg) hover:bg-(--pop-destructive-hover-bg) focus-visible:ring-(--pop-destructive-ring) active:bg-(--pop-destructive-fg) active:text-white data-[state=active]:bg-(--pop-destructive-fg) data-[state=active]:text-white",
        className,
      )}
      {...props}
    />
  );
}

export { Popover, PopoverTrigger, PopoverAnchor, PopoverPortal, PopoverContent, PopoverClose, PopoverItem };
