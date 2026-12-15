"use client";

import * as React from "react";
import { Check, ChevronRight } from "lucide-react";
import { ContextMenu as ContextMenuPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { Kbd } from "@/registry/syncai/ui/kbd";
import {
  menuItemClass,
  menuItemDestructiveClass,
  menuLabelClass,
  menuSeparatorClass,
  menuSurfaceClass,
} from "@/registry/syncai/ui/menu";

// SyncAI Component Library › Context Menu (2646:484, items 2646:333).
//
// Opens on right-click, a long press on touch, Shift+F10 or the Menu key —
// Radix handles all four. It wears Dropdown's skin row for row — Menu's
// strings, 28 rows (the 2026-12-15 ruling: the 36 the Context Menu page draws
// lost to Dropdown's 28, which its own spec says it is "styled like"). What it
// adds is Kbd caps for shortcuts. One submenu level only.

const panelClass = menuSurfaceClass;

const motionClass =
  "z-50 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95";

const rowClass = cn(menuItemClass, "group/menu-row");

// The indicator lives in the row's left padding, so that side grows — as in Dropdown.
const markRowClass = cn(rowClass, "py-1 pr-2 pl-8");

function ContextMenu(props: React.ComponentProps<typeof ContextMenuPrimitive.Root>) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />;
}

function ContextMenuTrigger(props: React.ComponentProps<typeof ContextMenuPrimitive.Trigger>) {
  return <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" {...props} />;
}

function ContextMenuGroup(props: React.ComponentProps<typeof ContextMenuPrimitive.Group>) {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />;
}

function ContextMenuContent({
  className,
  container,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Content> & {
  /** 浮層要掛到哪個元素裡。預設是 body；放在有自己主題的區塊裡時，傳一個區塊內的元素，顏色才會跟著那個區塊。 */
  container?: HTMLElement | null;
}) {
  return (
    <ContextMenuPrimitive.Portal container={container}>
      <ContextMenuPrimitive.Content
        data-slot="context-menu-content"
        className={cn(panelClass, motionClass, "overflow-hidden", className)}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  );
}

function ContextMenuItem({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Item> & {
  /** destructive 是刪除這類動作：紅字，放在最後、前面隔一條分隔線。 */
  variant?: "default" | "destructive";
}) {
  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-variant={variant}
      className={cn(rowClass, variant === "destructive" && menuItemDestructiveClass, className)}
      {...props}
    />
  );
}

function Mark({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute left-2 flex size-3.5 items-center justify-center">
      <ContextMenuPrimitive.ItemIndicator>{children}</ContextMenuPrimitive.ItemIndicator>
    </span>
  );
}

function ContextMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>) {
  return (
    <ContextMenuPrimitive.CheckboxItem data-slot="context-menu-checkbox-item" className={cn(markRowClass, className)} {...props}>
      <Mark>
        <Check className="size-4" aria-hidden="true" />
      </Mark>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  );
}

function ContextMenuRadioGroup(props: React.ComponentProps<typeof ContextMenuPrimitive.RadioGroup>) {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />;
}

function ContextMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.RadioItem>) {
  return (
    <ContextMenuPrimitive.RadioItem data-slot="context-menu-radio-item" className={cn(markRowClass, className)} {...props}>
      <Mark>
        <span className="block size-2 rounded-full bg-current" />
      </Mark>
      {children}
    </ContextMenuPrimitive.RadioItem>
  );
}

function ContextMenuLabel({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Label>) {
  return (
    <ContextMenuPrimitive.Label
      data-slot="context-menu-label"
      className={cn(menuLabelClass, className)}
      {...props}
    />
  );
}

function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  );
}

/** A row's shortcut, drawn as a Kbd cap in the trailing column. It dims with a disabled row. */
function ContextMenuShortcut({ className, ...props }: React.ComponentProps<typeof Kbd>) {
  return (
    <Kbd
      data-slot="context-menu-shortcut"
      className={cn(
        "ml-auto",
        "group-data-[disabled]/menu-row:border-(--kbd-disabled-border) group-data-[disabled]/menu-row:bg-transparent group-data-[disabled]/menu-row:text-(--kbd-disabled-fg)",
        className,
      )}
      {...props}
    />
  );
}

function ContextMenuSub(props: React.ComponentProps<typeof ContextMenuPrimitive.Sub>) {
  return <ContextMenuPrimitive.Sub data-slot="context-menu-sub" {...props} />;
}

function ContextMenuSubTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubTrigger>) {
  return (
    <ContextMenuPrimitive.SubTrigger
      data-slot="context-menu-sub-trigger"
      className={cn(rowClass, "data-[state=open]:bg-(--menu-item-active-bg) data-[state=open]:text-(--menu-item-active-fg)", className)}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto size-3" aria-hidden="true" />
    </ContextMenuPrimitive.SubTrigger>
  );
}

function ContextMenuSubContent({
  className,
  container,
  // Dropdown's offsets: 4 clear of the parent panel, dropped 8 below the row.
  sideOffset = 14,
  alignOffset = 8,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubContent> & {
  sideOffset?: number;
  alignOffset?: number;
  /** 同 ContextMenuContent 的 container。 */
  container?: HTMLElement | null;
}) {
  return (
    <ContextMenuPrimitive.Portal container={container}>
      <ContextMenuPrimitive.SubContent
        data-slot="context-menu-sub-content"
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className={cn(panelClass, motionClass, "overflow-hidden", className)}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  );
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuGroup,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
};
