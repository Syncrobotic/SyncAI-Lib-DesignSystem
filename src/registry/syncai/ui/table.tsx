import * as React from "react";

import { cn } from "@/lib/utils";

/* The file's own sort glyphs (867:12277 / 867:12286 / 867:12299), drawn on the
   12x12 box it uses. Three descending rules in every state; the sorted pair adds
   an arrow beside them. Stroked with currentColor so the header's own colour
   carries them — the unsorted one is then dimmed by the wrapper rather than
   being a second colour. */
const sortPath = "M1.5 3H10.5 M1.5 6H7.5 M1.5 9H4.5";
const sortedRules = "M1.5 3H8 M1.5 6H5.5 M1.5 9H3.5";

function SortGlyph({ direction }: { direction: SortDirection }) {
  const arrow =
    direction === "asc" ? "M10 9V3 M8.5 4.5L10 3L11.5 4.5" : "M10 3V9 M8.5 7.5L10 9L11.5 7.5";
  return (
    <svg
      viewBox="0 0 12.04 12"
      className="size-3 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.08}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction ? `${sortedRules} ${arrow}` : sortPath} />
    </svg>
  );
}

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
      // overflow-hidden so the tinted header follows the shell's corner instead of drawing its own, smaller one.
      className={cn(bordered && "overflow-hidden rounded-lg border border-border shadow-e1", containerClassName)}
    >
      <div className="w-full overflow-x-auto">
        <table data-slot="table" className={cn("w-full caption-bottom border-collapse text-sm", className)} {...props} />
      </div>
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b [&_tr]:border-(--tb-head-border)", className)} {...props} />;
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
        // The 5% tint is hover and the 15% is selection, so hover is written last
        // and again under data-[state=selected] — otherwise a selected row would
        // keep its own fill on hover and the row would stop responding.
        "border-b border-(--tb-row-border) transition-colors",
        // outline-transparent at rest, even though nothing is drawn yet: the
        // resting outline-color is the UA's near-black, transition-colors
        // animates outline-color, and the width/style snap on instantly — so
        // hovering flashed a dark ring that then faded to the real one.
        "outline-transparent",
        // Body rows only. A header row is a TableRow too, so without this the
        // thead lit up and rang on hover like a data row.
        "[tbody_&]:data-[state=selected]:bg-(--tb-row-selected-bg)",
        "[tbody_&]:hover:bg-(--tb-row-hover-bg) [tbody_&]:data-[state=selected]:hover:bg-(--tb-row-hover-bg)",
        // The tinted row is ringed, not just filled. An outline rather than a
        // border because a border on a row in a border-collapse table would
        // move the rows; outline is drawn outside the layout and follows the
        // radius, so nothing shifts on hover.
        "[tbody_&]:hover:rounded-xs [tbody_&]:hover:outline [tbody_&]:hover:outline-1 [tbody_&]:hover:-outline-offset-1 [tbody_&]:hover:outline-(--tb-row-outline)",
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
  onSort,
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
  /** Called when the sort affordance is activated. */
  onSort?: () => void;
}) {
  return (
    <th
      data-slot="table-head"
      data-sortable={sortable || undefined}
      data-sorted={sorted || undefined}
      aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : sortable ? "none" : undefined}
      className={cn(
        // 278:3155 — 40 tall (36 compact), padded 16 across, 12px bold at
        // 1.5px tracking, and only the outer top corners rounded 8.
        // rounded-*-sm, not -lg: this project sets --radius to 12px and derives
        // --radius-lg as radius+12, so rounded-xl is 24px here rather than
        // Tailwind's stock 8 — which is what made the header corners bulge.
        // --radius-sm is radius-4, so it lands on the file's 8 exactly.
        "relative bg-(--tb-head-bg) px-4 py-0 align-middle font-bold text-xs tracking-[1.5px] whitespace-nowrap text-(--tb-head-fg) first:rounded-tl-sm last:rounded-tr-sm",
        "[&:has([role=checkbox])]:w-11 [&:has([role=checkbox])]:pr-0",
        compact ? "h-9" : "h-10",
        cellAlignClass[align],
        sortable && "cursor-pointer select-none hover:text-foreground",
        // 279:3271 — the sorted column is named twice over: the label turns
        // brand, and a 2px bar in the same colour sits on the row's divider,
        // starting at the cell's text rather than its edge (left-4, matching
        // the 16px the label is inset by) and running out to the right edge.
        // bottom-px keeps it clear of the 1px divider underneath.
        sorted && "text-primary after:absolute after:inset-x-0 after:bottom-px after:left-4 after:h-0.5 after:bg-primary after:content-['']",
        className,
      )}
      {...props}
    >
      {sortable ? (
        // A real button, so the column can be re-sorted from the keyboard as
        // well; the th keeps aria-sort. 279:3269 dims the unsorted glyph to
        // 30% rather than giving it a colour of its own.
        <button
          type="button"
          onClick={onSort}
          className={cn(
            // uppercase again here: the UA sheet sets text-transform:none on
            // button, and that beats what the th would otherwise pass down —
            // the sorted headers were rendering as "Value" against every other
            // section's "VALUE". Everything else inherits through preflight.
            // h-full as well as w-full: the button is the click target now, so
            // it has to cover the cell — otherwise the padding around the label
            // looks sortable but is not.
            "inline-flex h-full w-full cursor-pointer items-center gap-1 outline-none",
            "focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline)",
            cellJustifyClass[align],
          )}
        >
          {children}
          <span className={cn("inline-flex", !sorted && "opacity-30")}>
            <SortGlyph direction={sorted} />
          </span>
        </button>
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
        // 278:3160 — the body row is 46 tall (40 compact) including its 1px
        // divider, so the height is set outright rather than built from
        // padding: a row carrying a 28px action button has to come out the
        // same height as one carrying only text, and padding cannot do both.
        "px-4 py-0 align-middle whitespace-nowrap text-(--tb-cell-fg)",
        "[&:has([role=checkbox])]:w-11 [&:has([role=checkbox])]:pr-0",
        compact ? "h-10" : "h-[46px]",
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
