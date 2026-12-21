import * as React from "react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { StatusGlyph, type StatusGlyphStatus } from "@/registry/syncai/ui/status-glyph";

// SyncAI Component Library › Grouped List (2713:480) and its Row (2713:219).
//
// Robots, missions and settings on phones and side panels: each group is an
// overline heading over a surface on radius 16, rows at least 56 tall (a full
// touch target). The divider is drawn on the row's content, not the row, so it
// starts after the icon — the inset the file asks for — and the last row of a
// group has none. A row that goes somewhere is rendered as that link or button
// through asChild and only then takes the hover fill and focus ring.
// Comparing many fields wants a Table; past about 50 rows, a Data Grid or search.

function GroupedList({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="grouped-list" className={cn("flex w-full flex-col gap-6", className)} {...props} />;
}

function GroupedListSection({
  label,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  /** 組名，以大寫小字顯示在底板上方。 */
  label?: React.ReactNode;
}) {
  const id = React.useId();
  return (
    <section data-slot="grouped-list-section" aria-labelledby={label ? id : undefined} className={cn("flex flex-col gap-2", className)} {...props}>
      {label ? (
        <h3 id={id} className="px-4 text-[12px]/[18px] font-bold tracking-[1.1px] text-(--text-tertiary) uppercase">
          {label}
        </h3>
      ) : null}
      <ul className="flex list-none flex-col overflow-hidden rounded-lg border border-(--border-divider) bg-(--bg-elevated)">{children}</ul>
    </section>
  );
}

export interface GroupedListRowProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** 前方圖示，20。只在它真的幫得上忙時才放；同一組裡要嘛都有、要嘛都沒有。 */
  icon?: React.ReactNode;
  /** 標題，Medium 16。 */
  title: React.ReactNode;
  /** 標題下的說明，12。 */
  meta?: React.ReactNode;
  /** 後方：GroupedListStatus、GroupedListValue，或可點列的箭頭。 */
  trailing?: React.ReactNode;
  /** 整列可點時傳一個 a 或 button，才會有 hover 與聚焦框。 */
  asChild?: boolean;
  /** 列尾另外的按鈕（例如 ⋯ 選單），放在整列按鈕的外面，不會變成巢狀的按鈕。 */
  actions?: React.ReactNode;
}

function GroupedListRow({ icon, title, meta, trailing, asChild = false, actions, className, children, ...props }: GroupedListRowProps) {
  const Comp = asChild ? SlotPrimitive.Slot : "div";
  const inner = (
    <>
      {icon ? <span className="flex shrink-0 text-(--text-tertiary) [&>svg]:size-5">{icon}</span> : null}
      <span className="flex min-h-[58px] min-w-0 flex-1 items-center gap-3 border-b border-(--border-divider) py-2 pr-4 group-last/gl-row:border-b-0">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[16px]/6 font-medium text-(--text-primary)">{title}</span>
          {meta ? <span className="truncate text-[12px]/[18px] text-(--text-tertiary)">{meta}</span> : null}
        </span>
        {trailing ? <span className="flex shrink-0 items-center text-(--text-tertiary) [&>svg]:size-5">{trailing}</span> : null}
      </span>
    </>
  );
  return (
    <li data-slot="grouped-list-row" className={cn("group/gl-row", actions && "flex items-stretch")}>
      <Comp
        className={cn(
          "flex w-full min-w-0 items-center gap-3 pl-4 text-left transition-colors",
          "[&:is(a,button)]:cursor-pointer [&:is(a,button)]:hover:bg-(--fill-subtle)",
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-outline)",
          className,
        )}
        {...props}
      >
        {asChild && React.isValidElement<{ children?: React.ReactNode }>(children)
          ? React.cloneElement(children, undefined, inner)
          : inner}
      </Comp>
      {actions ? (
        <span className="flex shrink-0 items-center border-b border-(--border-divider) pr-2 group-last/gl-row:border-b-0">{actions}</span>
      ) : null}
    </li>
  );
}

/** A live status on the right: the Status Glyph and its word, Medium 14. */
function GroupedListStatus({
  status,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  /** 狀態圖形，見 Status Glyph。 */
  status: StatusGlyphStatus;
}) {
  return (
    <span className={cn("flex items-center gap-2 text-[14px]/5 font-medium text-(--text-secondary)", className)} {...props}>
      <StatusGlyph status={status} />
      {children}
    </span>
  );
}

/** A plain value on the right, 14 in the secondary ink. */
function GroupedListValue({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("text-[14px]/[22px] text-(--text-tertiary)", className)} {...props} />;
}

export { GroupedList, GroupedListSection, GroupedListRow, GroupedListStatus, GroupedListValue };
