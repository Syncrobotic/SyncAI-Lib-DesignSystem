import * as React from "react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { IconTile } from "@/registry/syncai/ui/icon-tile";

// SyncAI Component Library › Item (2711:283) and Item / Card (2711:488).
//
// One row of content — media, a title and description, something trailing —
// for people, files, integrations, settings links. No shell of its own: rows
// sit straight on whatever surface holds them. A row that goes somewhere is
// rendered as that link or button through asChild, and only then does it take
// the hover fill and the focus ring. Robots' live status belongs in Grouped
// List, sortable fields in Table, key–value pairs in Description List.

const interactiveClass =
  "[&:is(a,button)]:cursor-pointer [&:is(a,button)]:hover:bg-(--fill-subtle) outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline)";

function Item({
  className,
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  /** default 有標題和說明，高 62；compact 只有標題，高 48，右邊常放數量。 */
  size?: "default" | "compact";
  /** 把樣式套到唯一的子元素上 —— 整列可點時傳一個 a 或 button，才會有 hover 與聚焦框。 */
  asChild?: boolean;
}) {
  const Comp = asChild ? SlotPrimitive.Slot : "div";
  return (
    <Comp
      data-slot="item"
      data-size={size}
      className={cn(
        "flex w-full items-center gap-3 rounded-sm px-3 text-left transition-colors",
        size === "compact" ? "py-2" : "py-3",
        interactiveClass,
        className,
      )}
      {...props}
    />
  );
}

/** The 32 muted Icon Tile on the left. Pass the icon as its child. */
function ItemMedia({ className, children, ...props }: React.ComponentProps<typeof IconTile>) {
  return (
    <IconTile data-slot="item-media" size="sm" tone="muted" className={className} {...props}>
      {children}
    </IconTile>
  );
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-content" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props} />;
}

function ItemTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p data-slot="item-title" className={cn("truncate text-[14px]/5 font-bold text-(--text-primary)", className)} {...props} />
  );
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="item-description" className={cn("truncate text-[12px]/[18px] text-(--text-secondary)", className)} {...props} />;
}

/** The trailing column: a time or count (wrap it in ItemMeta), a chevron, or a menu button. Icons draw at 20. */
function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex shrink-0 items-center gap-2 text-(--text-secondary) [&>svg]:size-5", className)}
      {...props}
    />
  );
}

/** A short trailing value — a time, a count. Bold 12. */
function ItemMeta({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="item-meta" className={cn("text-[12px]/[18px] font-bold text-(--text-secondary) tabular-nums", className)} {...props} />;
}

/** Item / Card: a compact record — a header line, an item, and a footer under a hairline. Radius 16, padding 16. */
function ItemCard({ className, asChild = false, ...props }: React.ComponentProps<"div"> & {
  /** 整張卡是連結時傳一個 a 或 button，才會有 hover 與聚焦框。 */
  asChild?: boolean;
}) {
  const Comp = asChild ? SlotPrimitive.Slot : "div";
  return (
    <Comp
      data-slot="item-card"
      className={cn(
        "flex w-full flex-col gap-3 rounded-lg border border-(--border-divider) bg-(--bg-elevated) p-4 text-left transition-colors",
        "[&:is(a,button)]:cursor-pointer [&:is(a,button)]:hover:bg-(--item-card-hover-bg)",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline)",
        className,
      )}
      {...props}
    />
  );
}

/** The card's top line: a label on the left, a bold value on the right. */
function ItemCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-card-header"
      className={cn("flex items-center justify-between gap-3 text-[12px]/[18px] text-(--text-secondary) [&>:last-child:not(:first-child)]:font-bold", className)}
      {...props}
    />
  );
}

/** The card's middle row: ItemMedia, ItemContent, ItemActions side by side. */
function ItemCardBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-card-body" className={cn("flex items-center gap-3", className)} {...props} />;
}

function ItemCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-card-footer"
      className={cn("border-t border-(--border-divider) pt-3 text-[12px]/[18px] text-(--text-secondary)", className)}
      {...props}
    />
  );
}

export { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemMeta, ItemCard, ItemCardHeader, ItemCardBody, ItemCardFooter };
