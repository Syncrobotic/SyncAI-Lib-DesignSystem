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
 * `interactive` adds hover/focus affordance styling (for rows that navigate
 * or open something); `selected` tints the row as the active/checked item.
 *
 * Colors come from the shared --card/--border/--primary tokens (see
 * globals.css), so List automatically follows the docs' forced `.light`/
 * `.dark` preview-panel scoping without any `dark:` variants.
 * ------------------------------------------------------------------------- */

const listVariants = cva("flex w-full list-none flex-col", {
  variants: {
    variant: {
      divided: "overflow-hidden rounded-xl border border-(--card-hairline) bg-card shadow-e1",
      card: "gap-2",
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

const listItemVariants = cva("flex w-full items-center gap-4 text-left", {
  variants: {
    variant: {
      divided: "p-[17px]",
      card: "rounded-xl border border-primary/20 bg-primary/5 p-[17px]",
    },
    interactive: {
      true: "cursor-pointer transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring",
    },
    selected: {
      true: "",
    },
  },
  compoundVariants: [
    { variant: "divided", interactive: true, selected: false, className: "hover:bg-muted/40" },
    { variant: "card", interactive: true, selected: false, className: "hover:border-primary/30 hover:bg-primary/10" },
    { variant: "divided", selected: true, className: "bg-primary/[0.06] hover:bg-primary/[0.08]" },
    { variant: "card", selected: true, className: "border-primary/40 bg-primary/10" },
  ],
  defaultVariants: { variant: "divided", interactive: false, selected: false },
});

export interface ListItemProps
  extends Omit<React.ComponentProps<"li">, "onClick">,
    VariantProps<typeof listItemVariants> {
  /** Renders the row as a clickable `<button>`-like affordance (hover/focus states, keyboard-actionable). */
  interactive?: boolean;
  /** Marks the row as the current/active selection, tinting its background. */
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
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive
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
      className={cn("flex min-w-0 flex-1 flex-col gap-1", className)}
      {...props}
    />
  );
}

function ListItemTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="list-item-title"
      className={cn("truncate font-sans text-sm font-bold text-foreground", className)}
      {...props}
    />
  );
}

function ListItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="list-item-description"
      className={cn("truncate text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function ListItemMeta({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="list-item-meta"
      className={cn("pt-1 text-[10px] text-primary/85", className)}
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
