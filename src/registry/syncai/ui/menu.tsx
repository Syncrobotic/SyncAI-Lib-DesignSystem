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
 *
 * Menu also owns the skin both it and DropdownMenu wear. The four strings
 * below are the whole of it, and dropdown-menu.tsx imports them rather than
 * restating them — which is how the two drifted apart before, Menu keeping
 * the generic popover look while Dropdown was taken to the Figma spec
 * (website 403:12619 / library 312:2708). Colours come from --menu-* custom
 * properties scoped per :root/.dark/.light in globals.css, so a menu follows
 * the docs' forced light/dark panels without any `dark:` variants.
 */

/** The panel: 9 of padding on a 12 radius, a hairline and a blurred fill. */
export const menuSurfaceClass =
  "flex min-w-24 flex-col gap-0.5 rounded-md border border-(--menu-surface-border) bg-(--menu-surface-bg) p-2 text-sm text-(--menu-item-fg) shadow-[var(--menu-surface-shadow)] backdrop-blur-[var(--menu-surface-blur)]";

/** A row: 8/4 on a 6 radius, 12 from its icon, and the five states 312:3881
 *  lays out — default, hover, active, focused, disabled.
 *
 *  Hover is a wash of the brand, not the brand: `data-[highlighted]` is the
 *  same state, since that is what Radix sets when a DropdownMenu is driven by
 *  pointer or keyboard, where `hover` alone covers a Menu sitting still.
 *  Active is the row pressed — the same solid fill an open
 *  sub-trigger wears. It is spelled twice, once plain and once compounded
 *  with data-[highlighted], because a Radix row is highlighted the whole time
 *  the pointer is on it: the single-variant rules tie on specificity and the
 *  highlight, sorting later, kept its tint under a label that had already
 *  gone white. The compound outranks it, so pressing a row looks the same
 *  whether the menu is Radix's or Menu's own. Focused is a ring and no fill — the one place this differs
 *  from the file is that a keyboard-focused row keeps its highlight tint
 *  underneath the ring, because Radix highlights and focuses in one move. */
export const menuItemClass =
  "relative flex w-full cursor-pointer items-center gap-3 rounded-sm px-2 py-1 leading-5 outline-none select-none hover:bg-(--menu-item-hover-bg) data-[highlighted]:bg-(--menu-item-hover-bg) focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline) active:bg-(--menu-item-active-bg) active:text-(--menu-item-active-fg) data-[highlighted]:active:bg-(--menu-item-active-bg) data-[highlighted]:active:text-(--menu-item-active-fg) data-[state=active]:bg-(--menu-item-active-bg) data-[state=active]:text-(--menu-item-active-fg) unavailable:cursor-not-allowed unavailable:text-(--text-disabled) unavailable:hover:bg-transparent unavailable:data-[highlighted]:bg-transparent data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

/** A section heading: 10/15 with 0.5 tracking, 4 clear of the rows. */
export const menuLabelClass =
  "my-0.5 p-2 font-sans text-[10px] leading-[1.2] tracking-[0.5px] text-(--menu-label-fg) first:mt-0 data-[inset]:pl-8";

/** A divider: a hairline with 8 clear on each side. */
export const menuSeparatorClass = "pointer-events-none my-2 h-px w-full bg-(--menu-separator)";

/** A row that destroys something: the same five states in the destructive
 *  ramp instead of the brand's. Every one of them has to be restated, since a
 *  row left to menuItemClass alone would highlight and press in brand purple
 *  while its label stayed red. Focus is the exception: the grey ring is shared. */
export const menuItemDestructiveClass =
  "text-destructive hover:bg-destructive/10 data-[highlighted]:bg-destructive/10 active:bg-destructive active:text-destructive-foreground data-[highlighted]:active:bg-destructive data-[highlighted]:active:text-destructive-foreground data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground";

function Menu({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="menu"
      role="menu"
      className={cn(menuSurfaceClass, className)}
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
      className={cn(menuLabelClass, className)}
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
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  );
}

function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      // Tertiary text, not opacity: 60% of secondary fell to 2.6:1. On a pressed
      // or active row it follows the row's colour instead.
      className={cn(
        "ml-auto font-sans text-xs tracking-widest text-(--text-tertiary) in-active:text-inherit in-data-[state=active]:text-inherit",
        className,
      )}
      {...props}
    />
  );
}

interface MenuItemProps extends React.ComponentProps<"div"> {
  asChild?: boolean;
  inset?: boolean;
  disabled?: boolean;
  variant?: "default" | "destructive";
}

function MenuItem({
  className,
  asChild = false,
  inset,
  disabled,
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
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? undefined : 0}
      className={cn(
        menuItemClass,
        variant === "destructive" && menuItemDestructiveClass,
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

/** How long the pointer may be outside the pair before the sub-menu closes.
 *  Long enough to cut a corner on the way down to a row, short enough that a
 *  menu left behind does not linger. */
const SUB_CLOSE_DELAY = 220;

function MenuSub({ open: openProp, defaultOpen = false, onOpenChange, className, ...props }: MenuSubProps) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = React.useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const setOpen = React.useCallback(
    (next: boolean) => {
      cancelClose();
      setOpenState(next);
      onOpenChange?.(next);
    },
    [cancelClose, onOpenChange],
  );

  React.useEffect(() => cancelClose, [cancelClose]);

  return (
    <MenuSubContext.Provider value={{ open, setOpen }}>
      <div
        data-slot="menu-sub"
        // Opened on the trigger's mouseenter, so it has to close when the
        // pointer leaves the pair — otherwise the first hover leaves it open
        // for good. On a delay, though: the pointer travelling from the
        // trigger to a row further down the sub-menu clips the rows in
        // between, and closing on the first frame outside would pull the menu
        // out from under it. Coming back cancels the close.
        onMouseEnter={cancelClose}
        onMouseLeave={() => {
          cancelClose();
          closeTimer.current = setTimeout(() => setOpenState(false), SUB_CLOSE_DELAY);
        }}
        className={cn("relative", className)}
        {...props}
      />
    </MenuSubContext.Provider>
  );
}

function MenuSubTrigger({
  className,
  children,
  inset,
  ...props
}: React.ComponentProps<"div"> & { inset?: boolean }) {
  const { open, setOpen } = useMenuSubContext("MenuSubTrigger");
  return (
    <div
      data-slot="menu-sub-trigger"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={open}
      data-state={open ? "open" : "closed"}
      data-inset={inset}
      tabIndex={0}
      onClick={() => setOpen(!open)}
      onMouseEnter={() => setOpen(true)}
      className={cn(
        menuItemClass,
        "data-[state=open]:bg-(--menu-item-active-bg) data-[state=open]:text-(--menu-item-active-fg)",
        className,
      )}
      {...props}
    >
      {children}
      {/* 312:4677 — a 12 box, three quarters of a leading icon's 16. */}
      <ChevronRight className="ml-auto size-3" aria-hidden="true" />
    </div>
  );
}

function MenuSubContent({ className, ...props }: React.ComponentProps<"div">) {
  const { open } = useMenuSubContext("MenuSubContent");
  if (!open) return null;
  return (
    // The gap is padding on a wrapper, not a margin on the panel, so the
    // pointer crossing it is still inside the sub-menu. As a margin it was
    // dead space belonging to the parent menu, and reaching for the second
    // level meant leaving the pair — the menu closed before it could be
    // clicked. 312:4670 -> 312:4711: 4 clear of the parent panel, dropped 8 so
    // the two panels' corners do not meet; left-full is the trigger row's
    // right edge, which sits 10 inside the panel (9 of padding plus the
    // hairline), so the 14 carries that 10 as well.
    <div data-slot="menu-sub-bridge" className="absolute top-2 left-full z-10 pl-4">
      <div
        data-slot="menu-sub-content"
        role="menu"
        data-state="open"
        className={cn(menuSurfaceClass, className)}
        {...props}
      />
    </div>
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
