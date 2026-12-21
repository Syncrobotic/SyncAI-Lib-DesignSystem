import * as React from "react";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { GroupedListRow, GroupedListSection } from "@/registry/syncai/ui/grouped-list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";

// Responsive Table — Figma 2930:1031 (page "Responsive Table" 2930:388), drawn back from this code.
//
// One list of columns, two layouts: a Table where the component itself is at
// least 36rem wide, a Grouped List under that. Its own width decides, through a
// container query, so a narrow dashboard column on a wide screen gets the list
// too. The layout that does not fit is display:none, which also takes it out of
// the accessibility tree, so a screen reader meets exactly one of them.

export interface ResponsiveTableColumn<T> {
  key: string;
  header: React.ReactNode;
  /** 表格裡這一格的內容。 */
  cell: (row: T) => React.ReactNode;
  /** 數字靠右對齊。 */
  align?: "start" | "end";
  /** 窄版裡這一欄放哪：meta 是標題下那行（一兩項），trailing 是列尾的狀態（一欄），hidden 不顯示。第一欄永遠是標題。 */
  phone?: "meta" | "trailing" | "hidden";
  /** 窄版用的短寫法，例如電量表只寫「82 %」。 */
  phoneCell?: (row: T) => React.ReactNode;
}

export interface ResponsiveTableProps<T> {
  rows: readonly T[];
  columns: readonly ResponsiveTableColumn<T>[];
  /** 每一列穩定的 key。 */
  rowKey: (row: T) => React.Key;
  /** 給螢幕閱讀器的表格與清單名稱，例如 Robots。 */
  label: string;
  /** 打開一列：表格裡標題格變成按鈕，窄版整列變成帶箭頭的按鈕。 */
  onRowClick?: (row: T) => void;
  /** 每列的 ⋯ 選單或一兩個圖示按鈕：表格的最後一格、窄版列尾。 */
  rowActions?: (row: T) => React.ReactNode;
  /** 沒有資料時顯示，通常是 size="sm" 的 Empty State。 */
  empty?: React.ReactNode;
  /** auto 量自己的寬度；table 或 list 固定版型，例如永遠很窄的側欄。 */
  layout?: "auto" | "table" | "list";
  /** 橫向捲動時第一欄留在原地。 */
  stickyFirstColumn?: boolean;
  /** 表格最後一欄（操作欄）的螢幕閱讀器名稱。 */
  actionsLabel?: string;
  className?: string;
}

function ResponsiveTable<T>({
  rows,
  columns,
  rowKey,
  label,
  onRowClick,
  rowActions,
  empty,
  layout = "auto",
  stickyFirstColumn = false,
  actionsLabel = "Actions",
  className,
}: ResponsiveTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div data-slot="responsive-table" className={className}>
        {empty}
      </div>
    );
  }

  const [first, ...rest] = columns;
  const meta = rest.filter((c) => c.phone === "meta");
  const trailing = rest.find((c) => c.phone === "trailing");
  const phoneValue = (c: ResponsiveTableColumn<T>, row: T) => (c.phoneCell ?? c.cell)(row);
  const sticky = stickyFirstColumn && "sticky left-0 z-[1]";

  const table = (
    <Table
      bordered
      aria-label={label}
      // The same surface as the list layout, which the sticky column also paints; the bottom 6 lifts the
      // scrollbar off the shell's rounded corners.
      containerClassName="bg-(--bg-elevated) pb-1.5"
    >
      <TableHeader>
        <TableRow>
          {columns.map((c, i) => (
            <TableHead key={c.key} align={c.align === "end" ? "right" : "left"} className={cn(i === 0 && sticky)}>
              {c.header}
            </TableHead>
          ))}
          {rowActions ? (
            <TableHead className="w-px">
              <span className="sr-only">{actionsLabel}</span>
            </TableHead>
          ) : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={rowKey(row)}>
            {columns.map((c, i) => (
              <TableCell
                key={c.key}
                align={c.align === "end" ? "right" : "left"}
                className={cn(i === 0 && "font-medium text-(--text-primary)", i === 0 && sticky, i === 0 && sticky && "bg-(--bg-elevated) [tr:hover>&]:bg-[image:linear-gradient(var(--tb-row-hover-bg),var(--tb-row-hover-bg))]")}
              >
                {i === 0 && onRowClick ? (
                  <button
                    type="button"
                    onClick={() => onRowClick(row)}
                    className="cursor-pointer text-left font-medium underline-offset-4 outline-none hover:underline focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline)"
                  >
                    {c.cell(row)}
                  </button>
                ) : (
                  c.cell(row)
                )}
              </TableCell>
            ))}
            {rowActions ? (
              <TableCell align="right" className="w-px pr-2">
                {rowActions(row)}
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  const list = (
    <GroupedListSection aria-label={label}>
      {rows.map((row) => {
        const metaLine = meta.map((c, i) => (
          <React.Fragment key={c.key}>
            {i > 0 ? " · " : null}
            {phoneValue(c, row)}
          </React.Fragment>
        ));
        // Under 24rem the state moves below the title rather than squeezing it: one of the two copies is display:none.
        const state = trailing ? phoneValue(trailing, row) : null;
        const end = (
          <>
            {state ? <span className="hidden @sm:contents">{state}</span> : null}
            {onRowClick ? <ChevronRight aria-hidden="true" className="ml-2 size-5" /> : null}
          </>
        );
        const props = {
          title: first.cell(row),
          meta:
            meta.length || state ? (
              <>
                {metaLine}
                {state ? <span className="mt-1 flex @sm:hidden">{state}</span> : null}
              </>
            ) : undefined,
          trailing: trailing || onRowClick ? end : undefined,
          actions: rowActions?.(row),
        };
        return onRowClick ? (
          <GroupedListRow key={rowKey(row)} asChild {...props}>
            <button type="button" onClick={() => onRowClick(row)} />
          </GroupedListRow>
        ) : (
          <GroupedListRow key={rowKey(row)} {...props} />
        );
      })}
    </GroupedListSection>
  );

  return (
    <div data-slot="responsive-table" data-layout={layout} className={cn("@container w-full", className)}>
      {layout !== "list" ? <div className={cn(layout === "auto" && "hidden @xl:block")}>{table}</div> : null}
      {layout !== "table" ? <div className={cn(layout === "auto" && "@xl:hidden")}>{list}</div> : null}
    </div>
  );
}

export { ResponsiveTable };
