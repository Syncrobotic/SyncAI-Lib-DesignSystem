// @syncrobotic/table v0.79.0 · update: npx shadcn add @syncrobotic/table --overwrite
"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Which ends of a scrolling box still hide content along `axis` (sideways by default), so a fade can say there is more
 * that way. The data grid uses it too.
 */
export function useScrollEdges(ref: React.RefObject<HTMLElement | null>, axis: "x" | "y" = "x") {
  const [edges, setEdges] = React.useState({ start: false, end: false })
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const [pos, max] =
        axis === "x"
          ? [el.scrollLeft, el.scrollWidth - el.clientWidth]
          : [el.scrollTop, el.scrollHeight - el.clientHeight]
      const start = pos > 4
      const end = pos < max - 4
      setEdges((e) => (e.start === start && e.end === end ? e : { start, end }))
    }
    update()
    el.addEventListener("scroll", update, { passive: true })
    const ro = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update)
    ro?.observe(el)
    if (el.firstElementChild) ro?.observe(el.firstElementChild)
    return () => {
      el.removeEventListener("scroll", update)
      ro?.disconnect()
    }
  }, [ref, axis])
  return edges
}

/**
 * The cue that a box scrolls: content fades at each end that hides more, sideways by default (`axis="y"`: top to
 * bottom). A mask, so the background shows through with no smear over the rows. Put it on the scrolling box; draw the
 * edge on a box around it.
 */
export function scrollFadeMask(
  { start, end }: { start: boolean; end: boolean },
  /** Where the start fade begins (a CSS length), so a sticky column or header before it stays solid. */
  startAt?: string,
  axis: "x" | "y" = "x",
  /** How far each fade runs (a CSS length). */
  size = "2rem",
): React.CSSProperties | undefined {
  if (!start && !end) return undefined
  const from = startAt
    ? `black ${startAt}, transparent ${startAt}, black calc(${startAt} + ${size})`
    : `transparent, black ${size}`
  const image = `linear-gradient(to ${axis === "x" ? "right" : "bottom"}, ${start ? from : "black, black"}, ${end ? `black calc(100% - ${size}), transparent` : "black"})`
  return { maskImage: image, WebkitMaskImage: image }
}

/**
 * Dense data for dashboards; numbers are tabular, right-align numeric columns. Give phones their own layout first; a table
 * that still scrolls fades on the hidden side. `bare` inside a surface: only the hairlines between rows, so edges never nest;
 * add `flush` in a padded surface, so its text lines up with the surface's own.
 * `stickyFirstColumn` keeps the row's name in view while a wide table scrolls sideways.
 */
export type TableLabels = {
  /** Names the scrolling region when the table has no `label`, `aria-label` or caption. */
  region: string
}

export const defaultTableLabels: TableLabels = { region: "Table" }

/**
 * Dense rows for dashboards with tabular numbers. A table wider than its box scrolls sideways in a named region (a Tab
 * stop), with a fade at an edge that still hides columns.
 */
export function Table({
  className,
  bare,
  flush,
  stickyFirstColumn,
  maxHeight,
  fadeSize = "2rem",
  label,
  labels,
  ...props
}: React.ComponentProps<"table"> & {
  /**
   * Inside a surface (a card, a panel): no edge, no rounding, no header band or fill, only the hairlines between rows.
   * In a surface with no padding of its own (a `p-0` card that is the table's frame) the cells' padding keeps the text
   * off its edge.
   */
  bare?: boolean
  /**
   * With `bare`, in a surface with 16 px of padding or more: the table reaches 16 px into that padding on each side, so
   * the cells keep their padding (and a selected row its bar) while the first and last columns' text lines up with the
   * surface's content.
   */
  flush?: boolean
  /**
   * The first column (header and cells) stays put while the table scrolls sideways, with a hairline at its edge once the
   * rows have moved under it; the fade starts after it.
   */
  stickyFirstColumn?: boolean
  /**
   * The tallest the table may be (a CSS length, e.g. `"24rem"`): past it the rows scroll under a header that stays put,
   * fading at the top (under the header) and the bottom while rows are hidden there.
   */
  maxHeight?: string
  /**
   * How far each fade runs (a CSS length, default `"2rem"`). With tall rows, one row's height (`"var(--h-row)"`, or
   * the row's own) fades a whole row rather than its first line.
   */
  fadeSize?: string
  /** Names the scrolling region (a Tab stop). Defaults to the table's `aria-label`, then its caption. */
  label?: string
  labels?: Partial<TableLabels>
}) {
  const scroller = React.useRef<HTMLDivElement>(null)
  const edges = useScrollEdges(scroller)
  const rows = useScrollEdges(scroller, "y")
  const named = label ?? props["aria-label"]
  const captionId = React.useId()
  // A caption, once rendered, names the region instead of the fallback word. Set on the node: React does not render
  // aria-labelledby here, and the caption is a child it cannot see from this component.
  React.useLayoutEffect(() => {
    const el = scroller.current
    const caption = el?.querySelector<HTMLElement>(":scope > table > caption")
    if (!el) return
    if (named || !caption) return el.removeAttribute("aria-labelledby")
    caption.id ||= captionId
    el.setAttribute("aria-labelledby", caption.id)
  })
  // The sticky column's width, as --fade-start: the fade begins after it, and a cell focused by Tab scrolls clear of it
  // (scroll-padding). Set on the node so a resize does not render the table again.
  React.useLayoutEffect(() => {
    const el = scroller.current
    if (!el) return
    const first = stickyFirstColumn && el.querySelector<HTMLElement>(":scope > table > * > tr > :first-child")
    if (!first) {
      el.style.removeProperty("--fade-start")
      return
    }
    const update = () => el.style.setProperty("--fade-start", `${first.getBoundingClientRect().width}px`)
    update()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(update)
    ro.observe(first)
    return () => ro.disconnect()
  })
  // The header's height, as --fade-top: the top fade begins under it, and a row focused by Tab scrolls clear of it.
  React.useLayoutEffect(() => {
    const el = scroller.current
    const head = maxHeight && el?.querySelector<HTMLElement>(":scope > table > thead")
    if (!el) return
    if (!head) {
      el.style.removeProperty("--fade-top")
      return
    }
    const update = () => el.style.setProperty("--fade-top", `${head.getBoundingClientRect().height}px`)
    update()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(update)
    ro.observe(head)
    return () => ro.disconnect()
  })
  const across = scrollFadeMask(edges, stickyFirstColumn ? "var(--fade-start, 0px)" : undefined, "x", fadeSize)
  const down = maxHeight ? scrollFadeMask(rows, "var(--fade-top, 0px)", "y", fadeSize) : undefined
  // Both ways at once: each gradient keeps what it keeps, so the two masks intersect.
  const mask =
    across && down
      ? {
          maskImage: `${across.maskImage}, ${down.maskImage}`,
          WebkitMaskImage: `${across.maskImage}, ${down.maskImage}`,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }
      : (across ?? down)
  return (
    // The frame draws the edge and the focus ring, so the fade on the scrolling box never eats either.
    <div
      data-slot="table-frame"
      data-bare={bare || undefined}
      className={cn(
        "relative rounded-md ring-1 ring-border has-[>[data-slot=table-container]:focus-visible]:outline-2 has-[>[data-slot=table-container]:focus-visible]:outline-offset-2 has-[>[data-slot=table-container]:focus-visible]:outline-ring",
        bare ? cn("rounded-none ring-0", flush && "-mx-4") : "w-full",
      )}
    >
      <div
        ref={scroller}
        data-slot="table-container"
        // A table wider than the screen scrolls; keyboard users reach it with Tab and scroll it with the arrow keys.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region is a Tab stop so the keyboard can scroll it (WCAG 2.1.1)
        tabIndex={0}
        role="region"
        aria-label={named ?? labels?.region ?? defaultTableLabels.region}
        style={maxHeight ? { maxHeight, ...mask } : mask}
        // Chrome leaves a focused control that is partly in view where it is, half under the sticky column, so bring it
        // clear (scroll-padding keeps it after the column). Not a control in the sticky column, which is always in view.
        onFocus={
          stickyFirstColumn
            ? (e) => {
                if (e.target.closest("td, th")?.previousElementSibling)
                  e.target.scrollIntoView?.({ block: "nearest", inline: "nearest" })
              }
            : undefined
        }
        // focus-ring: the frame around it draws the ring (has-[…:focus-visible]), so the fade does not hide it.
        className={cn(
          "relative w-full overflow-x-auto outline-none",
          !bare && "rounded-md",
          stickyFirstColumn && "scroll-ps-(--fade-start)",
          maxHeight && "scroll-pt-(--fade-top) overflow-y-auto overscroll-contain",
        )}
      >
        <table
          data-slot="table"
          data-sticky-first-column={stickyFirstColumn || undefined}
          data-scrolled={(stickyFirstColumn && edges.start) || undefined}
          className={cn(
            "w-full caption-bottom text-sm",
            // Bare: the surface shows through the header and the rows; the header keeps its small muted words and hairline.
            bare && "[&_tbody]:bg-transparent [&_thead]:bg-transparent",
            // Opaque, on the row's own background, so the columns scroll behind it. The hairline is drawn by the cell
            // (a collapsed border would stay with the table), and only once something is behind it.
            // Rows scroll under the header: each header cell sticks, opaque, with the hairline under it drawn by the cell
            // (the row's collapsed border would scroll away). Over the sticky first column at the corner.
            maxHeight && [
              "[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-2",
              "[&_thead_th]:after:absolute [&_thead_th]:after:inset-x-0 [&_thead_th]:after:bottom-0 [&_thead_th]:after:h-px [&_thead_th]:after:bg-border",
              bare ? "[&_thead_th]:bg-card" : "[&_thead_th]:bg-muted",
              "[&_thead_tr>:first-child]:z-3",
            ],
            stickyFirstColumn && [
              "[&_tr>:first-child]:sticky [&_tr>:first-child]:start-0 [&_tr>:first-child]:z-1",
              "[&_tbody_tr>:first-child]:bg-card [&_tr[data-state=selected]>:first-child]:bg-accent",
              bare ? "[&_thead_tr>:first-child]:bg-card" : "[&_thead_tr>:first-child]:bg-muted",
              "data-scrolled:[&_tr>:first-child]:after:absolute data-scrolled:[&_tr>:first-child]:after:inset-y-0 data-scrolled:[&_tr>:first-child]:after:end-0 data-scrolled:[&_tr>:first-child]:after:w-px data-scrolled:[&_tr>:first-child]:after:bg-border",
            ],
            className,
          )}
          {...props}
        />
      </div>
    </div>
  )
}

export function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("bg-muted [&_tr]:border-b", className)} {...props} />
}

export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("bg-card [&_tr:last-child]:border-0", className)} {...props} />
}

export function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-border data-[state=selected]:bg-accent data-[state=selected]:*:first:selected-bar",
        className,
      )}
      {...props}
    />
  )
}

/**
 * A column header. Give it `sort` and `onSort` to make it sortable: the whole label becomes a button, the header announces
 * its order (aria-sort), and an arrow shows it; unsorted columns show a neutral two-way arrow.
 */
export function TableHead({
  className,
  children,
  sort,
  onSort,
  ...props
}: React.ComponentProps<"th"> & { sort?: "asc" | "desc" | false; onSort?: () => void }) {
  const sortable = onSort !== undefined
  // The swap pattern (like CopyButton): all three arrows are drawn in one spot and cross-fade, so a change of order
  // reads as a change instead of a jump.
  const arrow = (s: typeof sort, Icon: typeof ArrowUp) => (
    <Icon
      aria-hidden="true"
      className={cn(
        "absolute size-4 transition-[opacity,scale] duration-(--motion-fast) ease-(--ease-standard)",
        (sort || false) === s ? "scale-100 opacity-100" : "scale-60 opacity-0",
      )}
    />
  )
  return (
    <th
      data-slot="table-head"
      aria-sort={sortable ? (sort === "asc" ? "ascending" : sort === "desc" ? "descending" : "none") : undefined}
      className={cn(
        "h-(--h-md) px-4 text-left align-middle text-xs font-medium whitespace-nowrap text-muted-foreground",
        className,
      )}
      {...props}
    >
      {sortable ? (
        <button
          type="button"
          data-slot="table-head-sort"
          onClick={onSort}
          className={cn(
            "-mx-1 inline-flex h-(--h-sm) press items-center gap-2 rounded-xs px-1 hover:text-foreground",
            sort && "text-foreground",
          )}
        >
          {children}
          <span className="relative flex size-4 items-center justify-center">
            {arrow(false, ArrowUpDown)}
            {arrow("asc", ArrowUp)}
            {arrow("desc", ArrowDown)}
          </span>
        </button>
      ) : (
        children
      )}
    </th>
  )
}

export function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("h-(--h-row) px-4 align-middle whitespace-nowrap", className)}
      {...props}
    />
  )
}

/**
 * The last cell, holding the row's ⋯ menu or one or two icon buttons, as narrow as its content. On phones it keeps 8 px at
 * the end, so the ⋯ lines up down the table at every width.
 */
export function TableActionsCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-actions-cell"
      className={cn("h-(--h-row) w-0 pr-2 pl-0 text-right align-middle whitespace-nowrap sm:px-4", className)}
      {...props}
    />
  )
}

export function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption data-slot="table-caption" className={cn("py-3 text-sm text-muted-foreground", className)} {...props} />
  )
}
