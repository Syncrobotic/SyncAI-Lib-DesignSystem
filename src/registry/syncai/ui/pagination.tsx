import * as React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";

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
      className={cn("mx-auto flex w-full justify-center", className)}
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
        "inline-flex size-8 shrink-0 items-center justify-center rounded-md font-sans text-sm font-bold transition-colors duration-200 ease-out disabled:pointer-events-none disabled:opacity-30",
        isActive
          ? "border border-primary/30 bg-primary bg-[image:var(--btn-gradient-primary)] text-primary-foreground shadow-[var(--btn-glow-primary)]"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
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
        "inline-flex size-8 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors duration-200 ease-out hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30",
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
      <ChevronsLeft className="size-4" aria-hidden="true" />
    </PaginationNavButton>
  );
}

function PaginationPrevious({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <PaginationNavButton label="上一頁" className={className} {...props}>
      <ChevronLeft className="size-4" aria-hidden="true" />
    </PaginationNavButton>
  );
}

function PaginationNext({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <PaginationNavButton label="下一頁" className={className} {...props}>
      <ChevronRight className="size-4" aria-hidden="true" />
    </PaginationNavButton>
  );
}

function PaginationLast({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <PaginationNavButton label="最後一頁" className={className} {...props}>
      <ChevronsRight className="size-4" aria-hidden="true" />
    </PaginationNavButton>
  );
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="pagination-ellipsis"
      className={cn("flex size-8 items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" aria-hidden="true" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationFirst,
  PaginationPrevious,
  PaginationNext,
  PaginationLast,
  PaginationEllipsis,
};
