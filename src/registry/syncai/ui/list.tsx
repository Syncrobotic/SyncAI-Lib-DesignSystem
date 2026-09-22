"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * List — a vertical, scan-first stack of homogeneous rows. Follows the Figma
 * "List" spec (node 193:7101): fast top-to-bottom scanning, lightweight
 * information layering, and an intuitive slot for whatever affordance a row
 * needs (icon, avatar, badge, checkbox, chevron) — "萬物皆可嵌入的彈性".
 *
 * `variant` controls the physical shell:
 *  - divided (default): a single bordered/elevated shell; rows are separated
 *    by a hairline divider only — for a tightly related, single-surface feed
 *    (e.g. embedded inside a Card).
 *  - card: no outer shell; each row is its own soft-tinted rounded card,
 *    stacked with a gap — for a looser, "browsable" feed where every row
 *    reads as independently actionable.
 *
 * ListItem composes from small, swappable parts (mirrors Card's
 * Header/Title/Description/Action split):
 *  - ListItemLeading: fixed-size slot for an icon or an Avatar.
 *  - ListItemContent / ListItemTitle / ListItemDescription / ListItemMeta:
 *    the primary/secondary/tertiary text stack.
 *  - ListItemTrailing: slot for a trailing action (chevron, button, switch,
 *    badge, timestamp).
 *
 * `interactive` adds the hover/press affordance (for rows that navigate or
 * open something); `selected` holds the pressed treatment as the row's
 * resting state.
 *
 * Colors come from the shared --card/--border/--primary tokens (see
 * globals.css), so List automatically follows the docs' forced `.light`/
 * `.dark` preview-panel scoping without any `dark:` variants.
 * ------------------------------------------------------------------------- */

const listVariants = cva("flex w-full list-none flex-col", {
  variants: {
    variant: {
      divided: "overflow-hidden rounded-xl border border-(--card-hairline) bg-card shadow-e1",
      // 4 between cards. The file draws 8; the smaller gap is a deliberate
      // tightening of the stack on top of it.
      card: "gap-1",
    },
  },
  defaultVariants: { variant: "divided" },
});

export interface ListProps extends React.ComponentProps<"ul">, VariantProps<typeof listVariants> {}

function List({ className, variant = "divided", ...props }: ListProps) {
  return (
    <ul
      data-slot="list"
      data-variant={variant}
      className={cn(
        listVariants({ variant }),
        variant === "divided" &&
          "[&>[data-slot=list-item]:not(:last-child)]:border-b [&>[data-slot=list-item]:not(:last-child)]:border-border",
        className,
      )}
      {...props}
    />
  );
}

/* The Hover and Active rows of the library's state matrix (116:409 divided,
 * 115:2362 card). Both are written as token swaps so the two modes can differ
 * in kind and not just in value — see the --ls-* block in globals.css.
 *
 * Divided says "pressed" by recolouring its title, which is why the title
 * reads --ls-x-title-fg: the row redirects that property and the text picks
 * it up, rather than the row reaching down into the text with a descendant
 * rule. Its hairline is an inset shadow, not a border, so the state costs no
 * layout — a real border would shift every row below it by a pixel.
 *
 * Selected is drawn as the Active treatment held down: a pressed row is a
 * preview of what choosing it looks like. */
const itemActive = {
  divided: [
    "active:bg-(--ls-row-active-bg)",
    "active:shadow-[inset_0_0_0_1px_var(--ls-row-active-ring)]",
    "active:[--ls-x-title-fg:var(--ls-row-active-title)]",
  ].join(" "),
  card: [
    "active:border-(--ls-card-active-border)",
    "active:bg-(--ls-card-active-bg)",
    "active:shadow-[var(--ls-card-active-shadow)]",
  ].join(" "),
};

const listItemVariants = cva("flex w-full items-center gap-4 text-left", {
  variants: {
    variant: {
      // The shell is rounded-xl with overflow-hidden, so a square row loses its
      // fill — and, on dark Active, its hairline — inside the four corner arcs,
      // which is what made the corners read as a different colour. 11 is the
      // shell's 12 less its own 1px border.
      divided: "p-[17px] first:rounded-t-[11px] last:rounded-b-[11px]",
      card: "rounded-xl border border-(--ls-card-border) bg-(--ls-card-bg) p-[17px] shadow-[var(--ls-card-shadow)]",
    },
    interactive: {
      true: [
        "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
        // Named properties, not transition-colors: the states move box-shadow
        // too, and colors alone would snap the hairline in while the fill
        // crossfades.
        "transition-[background-color,border-color,box-shadow,color] duration-150 ease-out",
      ].join(" "),
    },
    selected: {
      true: "",
    },
  },
  compoundVariants: [
    {
      variant: "divided",
      interactive: true,
      selected: false,
      className: `hover:bg-(--ls-row-hover-bg) ${itemActive.divided}`,
    },
    {
      variant: "card",
      interactive: true,
      selected: false,
      className: [
        "hover:border-(--ls-card-hover-border)",
        "hover:bg-(--ls-card-hover-bg)",
        "hover:shadow-[var(--ls-card-hover-shadow)]",
        itemActive.card,
      ].join(" "),
    },
    {
      variant: "divided",
      selected: true,
      className:
        "bg-(--ls-row-active-bg) shadow-[inset_0_0_0_1px_var(--ls-row-active-ring)] [--ls-x-title-fg:var(--ls-row-active-title)]",
    },
    {
      variant: "card",
      selected: true,
      className:
        "border-(--ls-card-active-border) bg-(--ls-card-active-bg) shadow-[var(--ls-card-active-shadow)]",
    },
  ],
  defaultVariants: { variant: "divided", interactive: false, selected: false },
});

export interface ListItemProps
  extends Omit<React.ComponentProps<"li">, "onClick">,
    VariantProps<typeof listItemVariants> {
  /** Gives the row its hover and press treatment; with `onClick`, also makes it keyboard-actionable. */
  interactive?: boolean;
  /** Holds the pressed treatment as the row's resting state — the current/checked item. */
  selected?: boolean;
  onClick?: React.MouseEventHandler<HTMLLIElement>;
}

function ListItem({
  className,
  variant = "divided",
  interactive = false,
  selected = false,
  onClick,
  ...props
}: ListItemProps) {
  return (
    <li
      data-slot="list-item"
      data-variant={variant}
      data-interactive={interactive || undefined}
      data-state={selected ? "selected" : undefined}
      // Only a row that actually does something is announced and focused as a
      // control. `interactive` on its own is the hover/press affordance — a
      // card row whose only control is its checkbox stays a plain list item
      // rather than a button wrapped around one.
      role={interactive && onClick ? "button" : undefined}
      tabIndex={interactive && onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive && onClick
          ? (event) => {
              if ((event.key === "Enter" || event.key === " ") && onClick) {
                event.preventDefault();
                onClick(event as unknown as React.MouseEvent<HTMLLIElement>);
              }
            }
          : undefined
      }
      className={cn(listItemVariants({ variant, interactive, selected }), className)}
      {...props}
    />
  );
}

function ListItemLeading({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="list-item-leading"
      className={cn("flex size-7.5 shrink-0 items-center justify-center", className)}
      {...props}
    />
  );
}

function ListItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="list-item-content"
      // gap-1: I989:11657;115:1747 stacks title, body and meta 4 apart.
      className={cn("flex min-w-0 flex-1 flex-col gap-1", className)}
      {...props}
    />
  );
}

function ListItemTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="list-item-title"
      // The row redirects --ls-x-title-fg when it is pressed or selected; with
      // no redirect in play this falls through to the resting colour.
      // 16/24 — leading after the size class, or text-base's own would win.
      className={cn(
        "truncate font-sans text-base font-bold leading-6 text-[color:var(--ls-x-title-fg,var(--ls-title-fg))]",
        className,
      )}
      {...props}
    />
  );
}

function ListItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="list-item-description"
      // 14/20.
      className={cn("truncate text-sm leading-5 text-(--ls-body-fg)", className)}
      {...props}
    />
  );
}

function ListItemMeta({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="list-item-meta"
      // 12/18. No pt: the stack's own gap-1 already spaces it, and the extra 4
      // was pushing the row past the height the file draws.
      className={cn("text-xs leading-[18px] text-(--ls-meta-fg)", className)}
      {...props}
    />
  );
}

function ListItemTrailing({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="list-item-trailing"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  );
}

export {
  List,
  ListItem,
  ListItemLeading,
  ListItemContent,
  ListItemTitle,
  ListItemDescription,
  ListItemMeta,
  ListItemTrailing,
  listVariants,
  listItemVariants,
};
