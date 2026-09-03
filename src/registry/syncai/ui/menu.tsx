"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * Menu is a purely static layout primitive: it renders the list of items,
 * separators, labels and (nested) sub-menus, but owns no floating/overlay
 * logic of its own — no anchor, no portal, no dismiss-on-outside-click. It
 * relies entirely on whichever container renders it (a Dropdown's Popper
 * content, a Sidebar column, a Command Palette panel, ...) to decide how and
 * where it's presented. Because of that, `MenuSub`'s nested content is
 * positioned with plain CSS (`absolute left-full`) rather than Radix's
 * Popper — Menu itself doesn't know where its parent placed it on screen.
 */

function Menu({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="menu"
      role="menu"
      className={cn(
        "flex w-full min-w-32 flex-col gap-0.5 rounded-lg border border-input bg-popover p-1 text-popover-foreground shadow-e1",
        className,
      )}
      {...props}
    />
  );
}

function MenuGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="menu-group" role="group" className={cn("flex flex-col gap-0.5", className)} {...props} />
  );
}

function MenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<"div"> & { inset?: boolean }) {
  return (
    <div
      data-slot="menu-label"
      data-inset={inset}
      className={cn(
        "px-2 py-1.5 font-sans text-[10px] font-bold tracking-[0.5px] text-muted-foreground/70 uppercase data-[inset]:pl-8",
        className,
      )}
      {...props}
    />
  );
}

function MenuSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="menu-separator"
      role="separator"
      aria-orientation="horizontal"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      className={cn("ml-auto font-sans text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Shared visual treatment for both plain items and sub-triggers. */
const menuItemClasses =
  "relative flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground data-[highlighted]:bg-primary data-[highlighted]:text-primary-foreground data-[highlighted]:[&_svg]:text-primary-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground";

interface MenuItemProps extends React.ComponentProps<"div"> {
  asChild?: boolean;
  inset?: boolean;
  disabled?: boolean;
  /** Forces the "focused row" look the docs use to demo the highlighted state without requiring real focus/hover. */
  highlighted?: boolean;
  variant?: "default" | "destructive";
}

function MenuItem({
  className,
  asChild = false,
  inset,
  disabled,
  highlighted,
  variant = "default",
  ...props
}: MenuItemProps) {
  const Comp = asChild ? SlotPrimitive.Root : "div";
  return (
    <Comp
      data-slot="menu-item"
      role="menuitem"
      data-inset={inset}
      data-variant={variant}
      data-disabled={disabled ? "" : undefined}
      data-highlighted={highlighted ? "" : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? undefined : 0}
      className={cn(
        menuItemClasses,
        variant === "destructive" &&
          "text-destructive hover:bg-destructive/10 hover:text-destructive focus-visible:bg-destructive/10 focus-visible:text-destructive data-[highlighted]:bg-destructive data-[highlighted]:text-destructive-foreground [&_svg]:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------- Sub-menu ------------------------------- */
/* Still static: MenuSub only tracks open/closed state and hands the nested
   MenuSubContent plain CSS positioning — no Popper, no portal. */

interface MenuSubContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const MenuSubContext = React.createContext<MenuSubContextValue | null>(null);

function useMenuSubContext(component: string) {
  const context = React.useContext(MenuSubContext);
  if (!context) {
    throw new Error(`${component} must be used within <MenuSub>`);
  }
  return context;
}

interface MenuSubProps extends React.ComponentProps<"div"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function MenuSub({ open: openProp, defaultOpen = false, onOpenChange, className, ...props }: MenuSubProps) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const setOpen = React.useCallback(
    (next: boolean) => {
      setOpenState(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  return (
    <MenuSubContext.Provider value={{ open, setOpen }}>
      <div data-slot="menu-sub" className={cn("relative", className)} {...props} />
    </MenuSubContext.Provider>
  );
}

function MenuSubTrigger({
  className,
  children,
  inset,
  highlighted,
  ...props
}: React.ComponentProps<"div"> & { inset?: boolean; highlighted?: boolean }) {
  const { open, setOpen } = useMenuSubContext("MenuSubTrigger");
  return (
    <div
      data-slot="menu-sub-trigger"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={open}
      data-state={open ? "open" : "closed"}
      data-inset={inset}
      data-highlighted={highlighted ? "" : undefined}
      tabIndex={0}
      onClick={() => setOpen(!open)}
      onMouseEnter={() => setOpen(true)}
      className={cn(
        menuItemClasses,
        "data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto opacity-60" aria-hidden="true" />
    </div>
  );
}

function MenuSubContent({ className, ...props }: React.ComponentProps<"div">) {
  const { open } = useMenuSubContext("MenuSubContent");
  if (!open) return null;
  return (
    <div
      data-slot="menu-sub-content"
      role="menu"
      data-state="open"
      className={cn(
        "absolute top-0 left-full z-10 ml-1.5 flex min-w-32 flex-col gap-0.5 rounded-lg border border-input bg-popover p-1 text-popover-foreground shadow-e1",
        className,
      )}
      {...props}
    />
  );
}

export {
  Menu,
  MenuGroup,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuItem,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
};
