"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, GripVertical } from "lucide-react";

import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { SearchInput } from "@/registry/syncai/ui/search-input";
import { Button, type ButtonProps } from "@/registry/syncai/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";

/* ---------------------------------------------------------------------------
 * DataGrid — an advanced, data-dense grid built on top of the Table
 * primitives (Table/TableHeader/TableBody/TableRow/TableHead/TableCell).
 * Follows the Figma "Data Grid" spec (node 356:6375): a Table upgraded with
 * batch operations — sortable columns, checkbox row selection with a
 * contextual (selection-driven) toolbar, a search + import/export/add
 * toolbar, drag-to-reorder rows, a sticky/frozen leading column, and a
 * page-size + pager footer. State (search, sort, selection, order, paging)
 * is local by default so every doc-page demo works out of the box; consumers
 * can still fully control the underlying data via `columns`/`data`.
 * ------------------------------------------------------------------------- */

export type DataGridColumn<TData> = {
  id: string;
  header: React.ReactNode;
  /** Renders the cell's contents — return any node (text, Badge, link…). */
  accessor: (row: TData) => React.ReactNode;
  align?: "left" | "center" | "right";
  /** Enables a clickable, chevron-affordance sortable header. */
  sortable?: boolean;
  /** Value used for sort comparisons; falls back to `accessor`'s return value. */
  sortValue?: (row: TData) => string | number;
  /** Pins the column to the left edge with a scroll shadow (Figma "Frozen Columns"). */
  frozen?: boolean;
  className?: string;
};

export type DataGridAction = {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  variant?: ButtonProps["variant"];
};

export interface DataGridProps<TData> {
  columns: DataGridColumn<TData>[];
  data: TData[];
  getRowId: (row: TData) => string;
  className?: string;
  containerClassName?: string;
  /** Portal mount node for the page-size menu. Radix portals it to
   *  document.body, which escapes a `.dark` scope — pass a node inside that
   *  scope and the menu keeps the palette its trigger is in. */
  portalContainer?: HTMLElement | null;
  /** Adds a checkbox column with a header select-all control. */
  selectable?: boolean;
  defaultSelectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  /** Adds a leading drag-handle column for manual row reordering ("Column Management"). */
  reorderable?: boolean;
  /** Renders a trailing "Actions" column (typically a row-menu button). */
  rowActions?: (row: TData) => React.ReactNode;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  /** Default toolbar — search box + these action buttons. */
  toolbarActions?: DataGridAction[];
  /** Replaces the default toolbar with a selection-count bar + these actions once rows are selected. */
  contextualActions?: DataGridAction[];
  hideToolbar?: boolean;
  hidePagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  /** When set, the page-size control reads "{n} items" instead of a bare number. */
  pageSizeSuffix?: string;
  emptyMessage?: string;
}

export function DataGrid<TData>({
  columns,
  data,
  getRowId,
  className,
  containerClassName,
  portalContainer,
  selectable = false,
  defaultSelectedIds,
  onSelectedIdsChange,
  reorderable = false,
  rowActions,
  searchPlaceholder = "輸入關鍵字...",
  onSearchChange,
  toolbarActions,
  contextualActions,
  hideToolbar = false,
  hidePagination = false,
  pageSize: pageSizeProp = 4,
  pageSizeOptions = [4, 8, 12],
  pageSizeSuffix,
  emptyMessage = "沒有符合條件的資料",
}: DataGridProps<TData>) {
  const [search, setSearch] = React.useState("");
  const [sort, setSort] = React.useState<{ id: string; direction: "asc" | "desc" } | null>(null);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(() => new Set(defaultSelectedIds));
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(pageSizeProp);
  const [order, setOrder] = React.useState<string[]>(() => data.map(getRowId));
  const dragId = React.useRef<string | null>(null);
  // Which row the pointer is over and which of its edges is nearest, so the
  // drag can show where the release would land.
  const [dropTarget, setDropTarget] = React.useState<{ id: string; edge: "above" | "below" } | null>(null);

  // Keep manual row order in sync when the underlying dataset identity changes
  // (new/removed rows). This adjusts state during render — rather than in a
  // useEffect — per React's guidance for resetting/deriving state from props,
  // comparing against the previous `order` state (no refs needed).
  const nextIds = data.map(getRowId);
  const orderIdSet = new Set(order);
  const nextIdSet = new Set(nextIds);
  const isReconciled = nextIds.length === order.length && nextIds.every((id) => orderIdSet.has(id));
  if (!isReconciled) {
    const kept = order.filter((id) => nextIdSet.has(id));
    const added = nextIds.filter((id) => !orderIdSet.has(id));
    setOrder([...kept, ...added]);
  }

  const rowById = React.useMemo(() => {
    const map = new Map<string, TData>();
    data.forEach((row) => map.set(getRowId(row), row));
    return map;
  }, [data, getRowId]);

  const orderedRows = React.useMemo(
    () => order.map((id) => rowById.get(id)).filter((row): row is TData => Boolean(row)),
    [order, rowById],
  );

  const filteredRows = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return orderedRows;
    return orderedRows.filter((row) =>
      columns.some((col) => String(col.accessor(row) ?? "").toLowerCase().includes(query)),
    );
  }, [orderedRows, search, columns]);

  const sortedRows = React.useMemo(() => {
    if (!sort) return filteredRows;
    const col = columns.find((c) => c.id === sort.id);
    if (!col) return filteredRows;
    const key = col.sortValue ?? ((row: TData) => col.accessor(row) as unknown as string | number);
    const next = [...filteredRows].sort((a, b) => {
      const av = key(a);
      const bv = key(b);
      if (av === bv) return 0;
      const cmp = av > bv ? 1 : -1;
      return sort.direction === "asc" ? cmp : -cmp;
    });
    return next;
  }, [filteredRows, sort, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = React.useMemo(
    () => sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [sortedRows, currentPage, pageSize],
  );

  const filteredIds = React.useMemo(() => sortedRows.map(getRowId), [sortedRows, getRowId]);
  const selectedCount = filteredIds.filter((id) => selectedIds.has(id)).length;
  const allSelected = filteredIds.length > 0 && selectedCount === filteredIds.length;
  const someSelected = selectedCount > 0 && !allSelected;

  function updateSelection(next: Set<string>) {
    setSelectedIds(next);
    onSelectedIdsChange?.(Array.from(next));
  }

  function toggleRow(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    updateSelection(next);
  }

  function toggleAll() {
    const next = new Set(selectedIds);
    if (allSelected) filteredIds.forEach((id) => next.delete(id));
    else filteredIds.forEach((id) => next.add(id));
    updateSelection(next);
  }

  function clearSelection() {
    updateSelection(new Set());
  }

  function toggleSort(colId: string) {
    setSort((prev) => {
      if (!prev || prev.id !== colId) return { id: colId, direction: "asc" };
      if (prev.direction === "asc") return { id: colId, direction: "desc" };
      return null;
    });
  }

  function handleDrop(targetId: string) {
    const sourceId = dragId.current;
    dragId.current = null;
    if (!sourceId || sourceId === targetId) return;
    setOrder((prev) => {
      const next = prev.filter((id) => id !== sourceId);
      const targetIndex = next.indexOf(targetId);
      next.splice(targetIndex, 0, sourceId);
      return next;
    });
  }

  const extraCols = (reorderable ? 1 : 0) + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
  const showContextualToolbar = selectable && !!contextualActions?.length && selectedCount > 0;

  return (
    <div data-slot="data-grid" className={cn("flex w-full flex-col gap-4", className)}>
      {!hideToolbar ? (
        showContextualToolbar ? (
          <div
            data-slot="data-grid-contextual-toolbar"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/[0.05] px-5 py-3.5 shadow-e1 backdrop-blur-md"
          >
            <p className="font-sans text-sm font-bold text-primary">已選取 {selectedCount} 個項目</p>
            <div className="flex items-center gap-2">
              {contextualActions!.map((action) => (
                <Button
                  key={action.label}
                  type="button"
                  size="sm"
                  variant={action.variant ?? "secondary"}
                  onClick={action.onClick}
                >
                  {action.icon ? <action.icon className="size-3.5" aria-hidden="true" /> : null}
                  {action.label}
                </Button>
              ))}
              <button
                type="button"
                onClick={clearSelection}
                className="px-3 font-sans text-xs font-bold tracking-[0.02em] text-primary hover:underline"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <div data-slot="data-grid-toolbar" className="flex flex-wrap items-center justify-between gap-3">
            <div className="w-full max-w-[320px]">
              <SearchInput
                value={search}
                onValueChange={(next) => {
                  setSearch(next);
                  setPage(1);
                  onSearchChange?.(next);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
              />
            </div>
            {toolbarActions?.length ? (
              <div className="flex items-center gap-2">
                {toolbarActions.map((action) => (
                  <Button
                    key={action.label}
                    type="button"
                    // Default, not sm: 266:663 and 266:668 are both 40 tall, and
                    // at sm these sat at 32 beside a 40px field.
                    variant={action.variant ?? "secondary"}
                    onClick={action.onClick}
                  >
                    {action.icon ? <action.icon className="size-3.5" aria-hidden="true" /> : null}
                    {action.label}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
        )
      ) : null}

      {/* No `bordered`: 266:680 draws the table bare — the card that wraps it in
          the mock is the toolbar/table/pager shell around the whole grid, which
          on the docs site is the preview panel. Giving the table its own border
          as well put a second frame inside that one, and left the header's 8px
          top corners sitting inside a 16px one. */}
      <Table containerClassName={containerClassName}>
        <TableHeader>
          <TableRow>
            {reorderable ? <TableHead aria-label="拖曳排序" className="w-9" /> : null}
            {selectable ? (
              <TableHead aria-label="選取全部">
                <Checkbox
                  checked={allSelected ? true : someSelected ? "indeterminate" : false}
                  onCheckedChange={toggleAll}
                  disabled={filteredIds.length === 0}
                  aria-label="選取全部"
                />
              </TableHead>
            ) : null}
            {columns.map((col) => (
              <TableHead
                key={col.id}
                align={col.align}
                sortable={col.sortable}
                sorted={sort?.id === col.id ? sort.direction : false}
                onSort={col.sortable ? () => toggleSort(col.id) : undefined}
                className={cn(
                  col.frozen && "sticky left-0 z-10 shadow-[var(--tb-frozen-shadow)]",
                  col.className,
                )}
              >
                {col.header}
              </TableHead>
            ))}
            {rowActions ? <TableHead align="right">Actions</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageRows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length + extraCols}
                className="py-10 text-center text-muted-foreground"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            pageRows.map((row) => {
              const id = getRowId(row);
              const checked = selectedIds.has(id);
              return (
                <TableRow
                  key={id}
                  selected={checked}
                  // group/row so the frozen cell can pick the row's hover up:
                  // its own opaque background hides the row's fill, so it lays
                  // the same tint over itself instead.
                  className={cn(
                    "group/row",
                    // Where the row would land. Without it the drag showed only
                    // a ghost of the row being carried, and nothing about where
                    // releasing would put it. A 2px brand rule on the edge the
                    // pointer is nearest, drawn as an inset shadow so it does
                    // not take up space and shift the rows mid-drag.
                    dropTarget?.id === id &&
                      (dropTarget.edge === "above"
                        ? "shadow-[inset_0_2px_0_0_var(--brand-active)]"
                        : "shadow-[inset_0_-2px_0_0_var(--brand-active)]"),
                  )}
                  draggable={reorderable}
                  onDragStart={reorderable ? () => (dragId.current = id) : undefined}
                  onDragEnd={reorderable ? () => setDropTarget(null) : undefined}
                  onDragOver={
                    reorderable
                      ? (event) => {
                          event.preventDefault();
                          const box = event.currentTarget.getBoundingClientRect();
                          const edge = event.clientY < box.top + box.height / 2 ? "above" : "below";
                          setDropTarget((prev) =>
                            prev?.id === id && prev.edge === edge ? prev : { id, edge },
                          );
                        }
                      : undefined
                  }
                  onDrop={
                    reorderable
                      ? () => {
                          handleDrop(id);
                          setDropTarget(null);
                        }
                      : undefined
                  }
                >
                  {reorderable ? (
                    <TableCell className="w-9 cursor-grab text-muted-foreground active:cursor-grabbing">
                      <GripVertical className="size-4" aria-hidden="true" />
                    </TableCell>
                  ) : null}
                  {selectable ? (
                    <TableCell>
                      <Checkbox checked={checked} onCheckedChange={() => toggleRow(id)} aria-label={`選取 ${id}`} />
                    </TableCell>
                  ) : null}
                  {columns.map((col) => (
                    <TableCell
                      key={col.id}
                      align={col.align}
                      className={cn(
                        // bg has to be the panel's surface, not --background:
                        // that is the page behind the card, so the column read
                        // as a grey stripe. The row tint is then laid over it
                        // as an image layer, because the row's own hover fill
                        // sits behind this cell's opaque background and would
                        // otherwise skip the frozen column.
                        col.frozen &&
                          "sticky left-0 z-10 bg-(--tb-frozen-bg) shadow-[var(--tb-frozen-shadow)] group-hover/row:bg-[image:linear-gradient(var(--tb-row-hover-bg),var(--tb-row-hover-bg))]",
                        col.className,
                      )}
                    >
                      {col.accessor(row)}
                    </TableCell>
                  ))}
                  {rowActions ? <TableCell align="right">{rowActions(row)}</TableCell> : null}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {!hidePagination ? (
        <div data-slot="data-grid-pagination" className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-sans text-xs text-muted-foreground">Rows Per Page</span>
            <Select
              value={String(pageSize)}
              onValueChange={(value) => {
                setPageSize(Number(value));
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-fit min-w-[64px] gap-1.5 px-3 text-sm" aria-label="每頁筆數">
                <SelectValue>
                  {pageSize}
                  {pageSizeSuffix ?? ""}
                </SelectValue>
              </SelectTrigger>
              <SelectContent container={portalContainer}>
                {pageSizeOptions.map((size) => (
                  // A page-size menu holds two-character options, so it does not
                  // need the 44px rows the Select defaults to. Scoped here
                  // rather than changed on Select, which other pages size to
                  // their own spec.
                  <SelectItem key={size} value={String(size)} className="px-3 py-1.5 text-sm/[20px]">
                    {size}
                    {pageSizeSuffix ?? ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              aria-label="上一頁"
              className="inline-flex size-8 items-center justify-center rounded-[6.4px] text-(--dg-page-fg) transition-colors hover:bg-(--dg-page-bg) disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                aria-current={p === currentPage ? "page" : undefined}
                className={cn(
                  // 974:542 — 32px on a 6.4px radius, not the 12px rounded-md
                  // resolves to here. The current page is the Primary button's
                  // own ramp with its border and inset highlight, so it
                  // re-themes with the brand; the rest are #474552 at 14px,
                  // against the current one's bold 16.
                  //
                  // The file gives every other page a resting tint as well.
                  // Asked for on hover only, so the tint moved there and the
                  // rest of the strip sits on the card — which also stops the
                  // pager reading as a row of filled boxes with one of them
                  // merely darker. The prev/next arrows follow, or they would
                  // be the only tinted things left.
                  "inline-flex size-8 items-center justify-center rounded-[6.4px] font-sans transition-colors",
                  p === currentPage
                    ? "border-[0.8px] border-[color:var(--btn-border-primary)] bg-[image:var(--btn-gradient-primary)] text-[16px]/[24px] font-bold text-white shadow-[inset_0_0.8px_0.8px_0_rgba(255,255,255,0.08)]"
                    : "text-[14px]/[19.2px] text-(--dg-page-fg) hover:bg-(--dg-page-bg)",
                )}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              aria-label="下一頁"
              className="inline-flex size-8 items-center justify-center rounded-[6.4px] text-(--dg-page-fg) transition-colors hover:bg-(--dg-page-bg) disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
