import * as React from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Table — data-dense, structure-first primitives built on semantic <table>
 * elements. Follows the Figma "Table" spec (node 188:6444): a low-contrast
 * physical shell (tinted header row, hairline row dividers, restrained
 * hover/selection tints) so long, homogeneous rows of data stay scannable.
 *
 * Composition mirrors shadcn/ui's table primitives (Table/TableHeader/
 * TableBody/TableFooter/TableRow/TableHead/TableCell/TableCaption) but is
 * themed with this project's semantic tokens (--muted, --primary, --border)
 * rather than hard-coded colors, so it adapts to the forced-light/-dark
 * `.light`/`.dark` preview-panel scoping used across the docs site.
 * ------------------------------------------------------------------------- */

function Table({
  className,
  containerClassName,
  bordered = false,
  ...props
}: React.ComponentProps<"table"> & {
  containerClassName?: string;
  /** Wraps the table in a rounded, bordered "card" shell (Figma's default table chrome). */
  bordered?: boolean;
}) {
  return (
    <div
      data-slot="table-container"
      data-bordered={bordered || undefined}
      className={cn(bordered && "rounded-2xl border border-border shadow-e1", containerClassName)}
    >
      <div className="w-full overflow-x-auto">
        <table data-slot="table" className={cn("w-full caption-bottom border-collapse text-sm", className)} {...props} />
      </div>
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b [&_tr]:border-border", className)} {...props} />;
}

function TableBody({
  className,
  striped = false,
  ...props
}: React.ComponentProps<"tbody"> & {
  /** Tints every other row for easier horizontal tracking across wide tables. */
  striped?: boolean;
}) {
  return (
    <tbody
      data-slot="table-body"
      data-striped={striped || undefined}
      className={cn(
        "[&_tr:last-child]:border-0",
        striped && "[&_tr:nth-child(even)]:bg-muted/40",
        className,
      )}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t border-border bg-muted/50 font-bold [&>tr]:last:border-b-0", className)}
      {...props}
    />
  );
}

function TableRow({
  className,
  selected,
  ...props
}: React.ComponentProps<"tr"> & {
  /** Marks the row as selected (checkbox-driven multi-select), tinting its background. */
  selected?: boolean;
}) {
  return (
    <tr
      data-slot="table-row"
      data-state={selected ? "selected" : undefined}
      className={cn(
        "border-b border-border transition-colors hover:bg-muted/40 data-[state=selected]:bg-primary/[0.06] data-[state=selected]:hover:bg-primary/[0.1]",
        className,
      )}
      {...props}
    />
  );
}

type CellAlign = "left" | "center" | "right";

const cellAlignClass: Record<CellAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const cellJustifyClass: Record<CellAlign, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

type SortDirection = "asc" | "desc" | false;

function TableHead({
  className,
  align = "left",
  compact = false,
  sortable = false,
  sorted = false,
  children,
  ...props
}: React.ComponentProps<"th"> & {
  align?: CellAlign;
  /** Shrinks header height for dense/compact table layouts. */
  compact?: boolean;
  /** Renders a clickable header with a sort affordance icon. */
  sortable?: boolean;
  /** Current sort state — swaps the affordance for a directional arrow. */
  sorted?: SortDirection;
}) {
  const SortIcon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ChevronsUpDown;
  return (
    <th
      data-slot="table-head"
      data-sortable={sortable || undefined}
      data-sorted={sorted || undefined}
      aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : sortable ? "none" : undefined}
      className={cn(
        "bg-muted/60 px-4 align-middle font-bold text-xs tracking-[1.5px] whitespace-nowrap text-muted-foreground uppercase first:rounded-tl-lg last:rounded-tr-lg",
        "[&:has([role=checkbox])]:w-11 [&:has([role=checkbox])]:pr-0",
        compact ? "h-9" : "h-10",
        cellAlignClass[align],
        sortable && "cursor-pointer select-none hover:text-foreground",
        sorted && "text-primary",
        className,
      )}
      {...props}
    >
      {sortable ? (
        <span className={cn("inline-flex items-center gap-1", cellJustifyClass[align])}>
          {children}
          <SortIcon className="size-3 shrink-0" aria-hidden="true" />
        </span>
      ) : (
        children
      )}
    </th>
  );
}

function TableCell({
  className,
  align = "left",
  compact = false,
  ...props
}: React.ComponentProps<"td"> & {
  align?: CellAlign;
  /** Shrinks cell padding to match a compact/dense table row. */
  compact?: boolean;
}) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-4 align-middle whitespace-nowrap text-foreground",
        "[&:has([role=checkbox])]:w-11 [&:has([role=checkbox])]:pr-0",
        compact ? "py-2.5" : "py-[13px]",
        cellAlignClass[align],
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("mt-4 text-sm text-muted-foreground", className)} {...props} />;
}

export { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption };
