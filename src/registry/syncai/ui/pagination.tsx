import * as React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";

/* ---------------------------------------------------------------------------
 * Pagination — follows the Figma "Pagination" spec (node 338:5708). Lets
 * users step back and forth through a set of related pages, jump straight to
 * a page, or check current progress. It's a fixed, horizontally laid-out
 * control anchored under a data list — either a plain numbered switcher
 * ("01. Standard Numbers") or, for data-heavy tables, first/prev/next/last
 * jump controls paired with a page-size selector ("02. Data Intensive").
 *
 * Composed from primitives (mirrors shadcn's pagination shape so consumers
 * can freely mix numbered links, an ellipsis and first/last jump controls):
 *
 *   <Pagination>
 *     <PaginationContent>
 *       <PaginationItem><PaginationPrevious onClick={...} /></PaginationItem>
 *       <PaginationItem><PaginationLink isActive>1</PaginationLink></PaginationItem>
 *       <PaginationItem><PaginationLink>2</PaginationLink></PaginationItem>
 *       <PaginationItem><PaginationEllipsis /></PaginationItem>
 *       <PaginationItem><PaginationNext onClick={...} /></PaginationItem>
 *     </PaginationContent>
 *   </Pagination>
 *
 * `PaginationFirst`/`PaginationLast` add the outer "jump to edge" controls
 * used by the data-intensive variant; disable any nav button at a boundary
 * (e.g. `disabled={page === 1}` on `PaginationFirst`/`PaginationPrevious`).
 * ------------------------------------------------------------------------- */

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      // No mx-auto: with w-full it does nothing, and a caller that narrows
      // this to w-fit inside a justify-between row gets a pager that floats in
      // the leftover space instead of sitting at the end of it — the auto
      // margins eat the free space on both sides. w-full + justify-center
      // still centres it on its own.
      className={cn("flex w-full justify-center", className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul data-slot="pagination-content" className={cn("flex flex-row flex-wrap items-center gap-2", className)} {...props} />
  );
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

interface PaginationLinkProps extends React.ComponentProps<"button"> {
  isActive?: boolean;
}

function PaginationLink({ className, isActive, disabled, ...props }: PaginationLinkProps) {
  return (
    <button
      type="button"
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive || undefined}
      disabled={disabled}
      className={cn(
        // 245:1619 — a 32 box on an 8 radius. rounded-md is 12 on this scale,
        // so the corner is stated by its token. Only the current page is bold;
        // the rest are regular, which is what separates them at a glance
        // before the fill does.
        "inline-flex size-8 shrink-0 items-center justify-center rounded-sm font-sans text-sm transition-colors duration-200 ease-out",
        "focus-visible:bg-(--pg-item-hover-bg) focus-visible:outline-solid focus-visible:outline-[1.6px] focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline)",
        isActive
          ? // The active page is the Primary button's ramp, hairline and glow
            // — 245:1578 samples #4e42a2 to #32276f along 135deg, which is
            // --btn-gradient-primary exactly.
            "border border-(--btn-border-primary) bg-[image:var(--btn-gradient-primary)] font-bold text-white shadow-[var(--btn-glow-primary)]"
          : // Hover lays a wash under the number and leaves its colour alone.
            "text-(--pg-item-fg) hover:bg-(--pg-item-hover-bg)",
        // The matrix marks disabled "no show" — a control at the end of the
        // range is taken away, not dimmed — but a consumer that would rather
        // keep the row from reflowing can still disable one.
        "unavailable:cursor-not-allowed unavailable:text-(--text-disabled) unavailable:hover:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

interface PaginationNavButtonProps extends React.ComponentProps<"button"> {
  label: string;
}

function PaginationNavButton({ className, label, children, ...props }: PaginationNavButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      data-slot="pagination-nav-button"
      className={cn(
        // Same 32 box and same wash as a page number, so a chevron and a digit
        // sit on one rhythm. 851:10920 draws the chevron at 20 among the
        // numbers; the data-intensive row runs it at 16 (851:10980), which is
        // a caller's override rather than a second size here.
        "inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-(--pg-item-fg) transition-colors duration-200 ease-out",
        "hover:bg-(--pg-item-hover-bg) focus-visible:bg-(--pg-item-hover-bg) focus-visible:outline-solid focus-visible:outline-[1.6px] focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline)",
        "unavailable:cursor-not-allowed unavailable:text-(--text-disabled) unavailable:hover:bg-transparent [&_svg]:size-5",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function PaginationFirst({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <PaginationNavButton label="第一頁" className={className} {...props}>
      <ChevronsLeft aria-hidden="true" />
    </PaginationNavButton>
  );
}

function PaginationPrevious({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <PaginationNavButton label="上一頁" className={className} {...props}>
      <ChevronLeft aria-hidden="true" />
    </PaginationNavButton>
  );
}

function PaginationNext({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <PaginationNavButton label="下一頁" className={className} {...props}>
      <ChevronRight aria-hidden="true" />
    </PaginationNavButton>
  );
}

function PaginationLast({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <PaginationNavButton label="最後一頁" className={className} {...props}>
      <ChevronsRight aria-hidden="true" />
    </PaginationNavButton>
  );
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="pagination-ellipsis"
      className={cn("flex size-8 items-center justify-center text-(--pg-item-fg)", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" aria-hidden="true" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

interface PaginationPageSizeProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Rows shown per page. */
  value: number;
  onValueChange: (value: number) => void;
  /** Sizes to offer; defaults to the file's 10 / 20 / 50. */
  options?: number[];
  /** Appended after the number in the trigger and the rows, e.g. " 筆". */
  suffix?: string;
  label?: React.ReactNode;
  /** Where to portal the menu — an element inside a scoped `.light`/`.dark`
   *  subtree, or the menu lands on document.body in the wrong palette. */
  container?: HTMLElement | null;
}

/** The "Rows Per Page" block both mocks draw beside the pager: a 12px label 8
 *  from a 70x36 trigger (851:10956 / 966:448). It lives here so the grid's
 *  footer and a pager built by hand cannot drift apart — they already had,
 *  down to the menu's row height. */
function PaginationPageSize({
  value,
  onValueChange,
  options = [10, 20, 50],
  suffix = "",
  label = "Rows Per Page",
  container,
  className,
  ...props
}: PaginationPageSizeProps) {
  return (
    <div data-slot="pagination-page-size" className={cn("flex items-center gap-2", className)} {...props}>
      <span className="font-sans text-xs leading-[1.2] text-(--pg-meta-fg)">{label}</span>
      <Select value={String(value)} onValueChange={(next) => onValueChange(Number(next))}>
        <SelectTrigger className="h-9 w-fit min-w-[70px] gap-1.5 px-3 text-sm" aria-label="每頁筆數">
          <SelectValue>
            {value}
            {suffix}
          </SelectValue>
        </SelectTrigger>
        <SelectContent container={container}>
          {options.map((size) => (
            // A page-size menu holds two-character options, so it does not
            // need the 44px rows Select defaults to. Scoped here rather than
            // changed on Select, which other pages size to their own spec.
            <SelectItem key={size} value={String(size)} className="px-3 py-1.5 text-sm/[20px]">
              {size}
              {suffix}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export {
  Pagination,
  PaginationPageSize,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationFirst,
  PaginationPrevious,
  PaginationNext,
  PaginationLast,
  PaginationEllipsis,
};
