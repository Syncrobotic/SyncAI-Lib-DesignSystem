// @syncrobotic/action-rail-shell v0.85.0 · update: npx shadcn add @syncrobotic/action-rail-shell --overwrite
"use client"

import * as React from "react"
import { ArrowLeft, Ellipsis, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuMoreTrigger,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncrobotic/ui/dropdown-menu"
import { InlineEdit } from "@/registry/syncrobotic/ui/inline-edit"
import { ScrollFade } from "@/registry/syncrobotic/ui/scroll-fade"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/syncrobotic/ui/tooltip"
import { Kbd, KbdGroup, useModKey } from "@/registry/syncrobotic/ui/kbd"
import { useMediaQuery } from "@/registry/syncrobotic/hooks/use-reduced-motion"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/syncrobotic/ui/resizable"

// The panel handle's type, through the kit's resizable, so the block lists no dependency of its own.
type PanelImperativeHandle = React.ComponentProps<typeof ResizablePanel>["panelRef"] extends
  React.Ref<infer T> | undefined
  ? T
  : never

/** One action in the rail. Give `href` to navigate (through `linkAs`) or `onSelect` to act. */
export type RailAction = {
  /** Keeps the button the same element while its label changes (Run → Stop), so focus stays on it. Default: its place. */
  id?: string
  label: string
  icon?: LucideIcon
  href?: string
  onSelect?: () => void
  /** The primary only: busy after it was pressed, e.g. while the next step starts. */
  loading?: boolean
  disabled?: boolean
  /** Why it is disabled, said under the button. Say it whenever `disabled` is set. */
  disabledReason?: string
  /**
   * A secondary only: a sentence more about it (it asks before it acts), shown in a tooltip on hover and focus, read by
   * assistive tech, and under the label in the phones' menu. Touch screens show no tooltip, so never put here what the
   * operator must know before pressing: say that in the confirmation.
   */
  hint?: string
  /**
   * `danger` for a step whose consequence raises an alarm or cannot be taken back (sound a site alarm, delete a job).
   * The primary takes a danger tint with a danger edge and words, never solid red, which is the emergency stop's alone;
   * a secondary takes danger words and the danger tint on hover and focus. Keep a danger secondary last. Name the
   * consequence in `label`, and confirm it in an AlertDialog from `onSelect`. Disabled, it is a plain disabled button.
   */
  tone?: "danger"
  /**
   * The key that runs it, shown at the end of the button with a mouse or trackpad and given to assistive tech as
   * `aria-keyshortcuts`: a key ("Enter", "S") or keys joined by "+" ("mod+z", "shift+enter"), `mod` being ⌘ on a Mac and
   * Ctrl elsewhere. The shell shows it only; bind the key yourself.
   */
  shortcut?: string
}

// "mod+z" → the keys to draw (⌘ or Ctrl, then Z) and the aria-keyshortcuts value (Meta+Z or Control+Z).
const keyNames: Record<string, [shown: string, aria: string]> = {
  shift: ["Shift", "Shift"],
  alt: ["Alt", "Alt"],
  enter: ["Enter", "Enter"],
  esc: ["Esc", "Escape"],
  escape: ["Esc", "Escape"],
  space: ["Space", "Space"],
  backspace: ["Backspace", "Backspace"],
  delete: ["Delete", "Delete"],
  tab: ["Tab", "Tab"],
}
function railShortcut(shortcut: string, mod: string) {
  const keys = shortcut.split("+").map((k) => {
    const lower = k.trim().toLowerCase()
    if (lower === "mod") return mod === "⌘" ? (["⌘", "Meta"] as const) : (["Ctrl", "Control"] as const)
    const named = keyNames[lower]
    if (named) return named
    const key = k.trim().length === 1 ? k.trim().toUpperCase() : k.trim()
    return [key, key] as const
  })
  return { shown: keys.map((k) => k[0]), aria: keys.map((k) => k[1]).join("+") }
}

export type ActionRailStep = {
  /** What the next step is, e.g. "Review 24 new labels". */
  title: string
  /** One short line of what it does. */
  description?: string
}

/**
 * One item at the right of the top bar that folds into the ⋯ menu when the bar runs out of room. Give the items in
 * priority order: the last folds first. An item with `onSelect` or `href` is a button in the bar and an item in the menu;
 * one with only `node` (a badge, a status, the engine in use) shows as is in the bar and as its `label` in the menu.
 */
export type ActionRailHeaderItem = {
  /** Keeps the item the same element as it folds and comes back. */
  id: string
  /** Its words: the button's text, the icon's name with `iconOnly`, and the menu's row. */
  label: string
  icon?: LucideIcon
  /** In the bar only the icon, named by `label` (a theme toggle). */
  iconOnly?: boolean
  /** In the bar, your own element instead of a button (a badge, a status). The menu still shows `label`. */
  node?: React.ReactNode
  href?: string
  onSelect?: () => void
  disabled?: boolean
}

/** How wide the leading column is from 1536 px. */
export type ActionRailColumnWidth =
  | "md"
  | "lg"
  | "fill"
  /** @deprecated Use `"md"`, the kit's size name. Still works until the next minor release. */
  | "default"
  /** @deprecated Use `"lg"`, the kit's size name. Still works until the next minor release. */
  | "wide"

// From 1536 px only: at 1280 px a wide or filled leading column leaves main 408 or 444 px, too narrow for a map with its
// overlays and the stop's corner. At 1536 px main keeps 664 px beside a wide one, 572 px beside a filled one.
const leadingWidths: Record<"md" | "lg" | "fill", string> = {
  md: "w-72",
  lg: "w-72 2xl:w-120",
  fill: "w-72 2xl:w-auto 2xl:min-w-0 2xl:flex-1",
}
/** The deprecated names to the scale's: default is md, wide is lg. */
const widthOf = (w?: ActionRailColumnWidth) => (w === "default" ? "md" : w === "wide" ? "lg" : (w ?? "md"))

/** A side column of the workspace. Its title heads it, in a row as tall as every column's head, and names its landmark. */
export type ActionRailColumn = {
  title: string
  /** Small controls at the right of the column's head row (an icon button, a count). */
  actions?: React.ReactNode
  /**
   * The leading column's width: `md` (the default) 288 px; `lg` 480 px, for pictures (camera tiles); `fill` an equal
   * share with `main`, so a picture there is as large as the one in `main`. Below 1536 px every width is md, so `main`
   * keeps room for a map. Only `leading` reads it. `"default"` and `"wide"` are deprecated names for md and lg.
   */
  width?: ActionRailColumnWidth
  /**
   * Lets people drag the line between it and `main` (or focus it and press ← →) where the column shows beside `main`.
   * It starts at 288 px (`leading`, whose `width` is then not read) or 360 px (`panel`). `min` and `max` are CSS sizes
   * ("240px", "20rem", "40%" of the row); default the starting width and "50%". `autoSaveId` keeps the width in this
   * browser; one shell saves under the first it finds (panel, then leading). Where the column stacks or hides, nothing changes.
   */
  resizable?: { min?: string; max?: string; autoSaveId?: string }
  children: React.ReactNode
}

export type ActionRailShellLabels = {
  /** The back button. */
  back: string
  /** The logo link's name when no `product` is given. */
  home: string
  /** Small words above the step's title. */
  stepLabel: string
  /** The phones' menu of the rail's small actions. */
  moreActions: string
  /** The top bar's ⋯ menu, which holds the header items that do not fit. */
  headerMore: string
  /** The skip link to `<main>`, the shell's first Tab stop. */
  skip: string
  /** With `onTitleChange`: the title field's name, and the title's description at rest. */
  renameTitle: string
}

export const defaultActionRailShellLabels: ActionRailShellLabels = {
  back: "Back",
  home: "Home",
  stepLabel: "Next step",
  moreActions: "More actions",
  headerMore: "More",
  skip: "Skip to content",
  renameTitle: "Rename",
}

type ActionRailShellProps = {
  /** The page's title in the top bar. */
  title: string
  /**
   * Makes the title editable in place (InlineEdit): it reads as the plain title until a click, Enter or F2 turns it into
   * a field; Enter or leaving it saves (trimmed, not when empty or unchanged), Esc cancels. Pass the new `title` back.
   */
  onTitleChange?: (title: string) => void
  /**
   * The product's mark at 28 px, first in the top bar and a link home: a full-screen workspace keeps its product in view.
   * Leave it out when the page sits inside an app shell that already shows one.
   */
  logo?: React.ReactNode
  /** The product's name: what the logo link says. Default "Home". */
  product?: string
  /** Where the logo links to. Default "/". */
  home?: string
  /** Levels above this page (a Breadcrumb's links), shown before the title from 768 px. */
  breadcrumb?: React.ReactNode
  /** Go up a level. Also called by ← and Esc, unless someone is typing or an overlay is open. */
  onBack?: () => void
  backLabel?: string
  /** Buttons at the right end of the top bar. They never fold, so keep them few: the key action. */
  actions?: React.ReactNode
  /** Items before `actions`, in priority order. Those that do not fit fold into a ⋯ menu, last first, instead of wrapping. */
  headerItems?: ActionRailHeaderItem[]
  /**
   * A column left of `main` (a run history), from 1280 px, 288 px wide unless its `width` says otherwise. Below 1280 px
   * it is not shown: reach it from a top-bar button that opens a Sheet. `leading` or `panel` makes the page a workspace:
   * from 1024 px it fills the screen, with no page column, and each column scrolls on its own.
   */
  leading?: ActionRailColumn
  /**
   * A column right of `main` (the fields for the next step), from 1024 px, with the rail pinned at its bottom. On phones
   * it follows `main`, and the rail stays the bar at the bottom.
   */
  panel?: ActionRailColumn
  /** The step the rail is for. */
  step: ActionRailStep
  /** Small words above the step's title. Default "Next step". */
  stepLabel?: string
  /** The one large button: what this page is for. */
  primary: RailAction
  /** A few related small actions. On phones they move into a menu beside the primary. */
  secondary?: RailAction[]
  /**
   * The secondary rows' height: `md` (44 px) or `sm`, 36 px with a mouse or trackpad for a rail with several rows on a
   * short screen. On any touch screen `sm` is 44 px too.
   */
  secondarySize?: "sm" | "md"
  /**
   * The rail's head row, from 1024 px: as tall as a column's head (ActionRailColumnHeader in `main`) with the same
   * hairline, so the two lines run on at one height. A title at its left and small controls at its right; an empty title
   * keeps the row. Not read with `panel`, whose own head row is above the rail.
   */
  header?: { title?: string; actions?: React.ReactNode }
  /**
   * One icon button at the end of the step's title line (help, with its own name), centred on it: its 44 px target
   * overhangs the line instead of making it taller, so the primary stays where it is.
   */
  stepTrailing?: React.ReactNode
  /** Name of the phones' menu button. Default "More actions". */
  moreLabel?: string
  /** Swap in your router's link (e.g. next/link). */
  linkAs?: React.ElementType
  /** The words it shows and says, to translate them (actionRailShellLabels in labels-zh-tw). `backLabel`, `stepLabel` and `moreLabel` win over them. */
  labels?: Partial<ActionRailShellLabels>
  children: React.ReactNode
}

const typing = (t: EventTarget | null) =>
  t instanceof Element &&
  !!t.closest(
    "input, textarea, select, [contenteditable='true'], [contenteditable=''], [role=textbox], [role=combobox], [role=spinbutton]",
  )
// Widgets that use ← themselves (tabs, radio groups, sliders, menus, grids, a carousel's tiles) keep it.
const ownsArrows = (t: EventTarget | null) =>
  t instanceof Element &&
  !!t.closest(
    "[role=tablist], [role=radiogroup], [role=slider], [role=listbox], [role=menu], [role=menubar], [role=grid], [role=tree], [role=toolbar]",
  )
const overlayOpen = () =>
  !!document.querySelector(
    "[role=dialog][data-state=open], [role=alertdialog][data-state=open], [role=menu][data-state=open], [role=listbox][data-state=open]",
  )

/** The title keeps at least this much room (or its whole width, if less) before header items stop folding and it truncates. */
const TITLE_MIN_REM = 10
const px = (v: string) => parseFloat(v) || 0

/**
 * A column's head row: --h-row tall with a hairline, so the hairlines of every column run on in one line. The side
 * columns draw theirs; put this first in `main` to give it the same row.
 */
export function ActionRailColumnHeader({
  title,
  id,
  children,
  className,
}: {
  title: string
  id?: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div
      data-slot="action-rail-column-header"
      className={cn(
        "flex h-(--h-row) shrink-0 items-center gap-2 border-b border-border px-4",
        "in-data-[slot=action-rail-main]:-mx-4 in-data-[slot=action-rail-main]:-mt-4 in-data-[slot=action-rail-main]:mb-4",
        className,
      )}
    >
      <h2 id={id} className="min-w-0 flex-1 truncate text-sm font-medium">
        {title}
      </h2>
      {children && <div className="flex shrink-0 items-center gap-1">{children}</div>}
    </div>
  )
}

// The step's title on one line. Cut, it shows the whole title in a tooltip on hover; uncut, no tooltip repeats it.
function StepTitle({ id, children }: { id: string; children: string }) {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLHeadingElement>(null)
  return (
    <Tooltip
      open={open}
      onOpenChange={(o) => setOpen(o && !!ref.current && ref.current.scrollWidth > ref.current.clientWidth)}
    >
      <TooltipTrigger asChild>
        <h2
          ref={ref}
          id={id}
          data-slot="action-rail-step-title"
          className="min-w-0 flex-1 truncate font-bold max-lg:font-medium"
        >
          {children}
        </h2>
      </TooltipTrigger>
      {/* The heading already carries the whole title for assistive tech. */}
      <TooltipContent aria-hidden="true">{children}</TooltipContent>
    </Tooltip>
  )
}

// A phone menu item's words: its label, and its hint under it, where no tooltip shows.
function MenuWords({ label, hint }: { label: string; hint?: string }) {
  if (!hint) return <>{label}</>
  return (
    <span className="flex flex-col">
      {label}
      <span className="text-xs text-muted-foreground">{hint}</span>
    </span>
  )
}

/**
 * A task page: the next step alone in a right column (one primary button, a few actions), a phone bottom bar, or a
 * full-screen workspace. Not a product's frame; full screen, `logo` shows the product. Inside an app shell it is the
 * page. From 1024 px the rail stays in view. With `leading` or `panel` the columns scroll on their own. ← and Esc call
 * `onBack`.
 */
export function ActionRailShell({
  title,
  onTitleChange,
  logo,
  product,
  home = "/",
  breadcrumb,
  onBack,
  backLabel,
  actions,
  headerItems = [],
  leading,
  panel,
  step,
  stepLabel,
  primary,
  secondary = [],
  header,
  stepTrailing,
  secondarySize = "md",
  moreLabel,
  linkAs: Link = "a",
  labels,
  children,
}: ActionRailShellProps) {
  const l = { ...defaultActionRailShellLabels, ...labels }
  const back = backLabel ?? l.back
  const autoId = React.useId()
  const mainId = `${autoId}main`
  const workspace = !!(leading || panel)
  const rail = React.useRef<HTMLElement>(null)
  const topBar = React.useRef<HTMLElement>(null)
  const [barHeight, setBarHeight] = React.useState<number | null>(null)
  const [shown, setShown] = React.useState(headerItems.length)
  const titleId = React.useId()
  const reasonId = React.useId()
  const leadingId = React.useId()
  const panelId = React.useId()
  // Resizable columns share one panel group with `main`. Below 1024 px it is display: contents, so the page is laid out as
  // without it. Below 1280 px, where it is hidden, the leading column stays mounted but collapsed, so it takes no share.
  const lg = useMediaQuery("(min-width: 64rem)", true)
  const xl = useMediaQuery("(min-width: 80rem)", true)
  const leadingResizes = !!leading?.resizable
  const panelResizes = !!panel?.resizable
  const saveId = panel?.resizable?.autoSaveId ?? leading?.resizable?.autoSaveId
  // The panels' ids name them in the saved layout and in the page, so they are stable and unique per shell.
  const groupKey = saveId ?? autoId
  const leadingPanel = React.useRef<PanelImperativeHandle>(null)
  const panelPanel = React.useRef<PanelImperativeHandle>(null)
  const leadingWidth = React.useRef<number | null>(null)
  // Collapsing and expanding the leading column keeps both columns' widths in pixels.
  React.useEffect(() => {
    const l = leadingPanel.current
    if (!l) return
    const p = panelPanel.current
    const panelWidth = p?.getSize().inPixels
    if (xl) {
      if (l.isCollapsed()) l.expand()
      if (leadingWidth.current) l.resize(leadingWidth.current)
    } else if (!l.isCollapsed()) l.collapse()
    if (p && panelWidth) p.resize(panelWidth)
  }, [xl])

  // ← and Esc go back. Not while typing, not with a modifier (Alt+← is the browser's own back), not when an overlay is
  // open (its Esc closes it) and not for ← inside a widget that moves with arrows.
  React.useEffect(() => {
    if (!onBack) return
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return
      if (e.key !== "Escape" && e.key !== "ArrowLeft") return
      if (typing(e.target) || overlayOpen()) return
      if (e.key === "ArrowLeft" && ownsArrows(e.target)) return
      e.preventDefault()
      onBack()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onBack])

  // On phones the rail is fixed over the page; pad the page by its real height, which grows with a long title or density.
  // The page scrolls, so its scroll padding takes the same height: a field or thumbnail that gets focus near the bottom
  // scrolls clear of the bar instead of stopping under it (WCAG 2.4.11).
  React.useEffect(() => {
    const el = rail.current
    if (!el) return
    const root = document.scrollingElement instanceof HTMLElement ? document.scrollingElement : null
    const before = root?.style.scrollPaddingBottom ?? ""
    const ro = new ResizeObserver(() => {
      setBarHeight(el.offsetHeight)
      if (root)
        root.style.scrollPaddingBottom =
          getComputedStyle(el).position === "fixed"
            ? `calc(${el.offsetHeight}px + 1rem + env(safe-area-inset-bottom))`
            : before
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      if (root) root.style.scrollPaddingBottom = before
    }
  }, [])

  // The top bar never wraps. Each header item's width is measured while it shows and remembered while it is folded. The
  // items that fit beside the back button, the breadcrumb, `actions` and the title (down to TITLE_MIN_REM; then it
  // truncates) stay; the rest fold into the ⋯ menu, last first. The bar's own size drives it, so it follows the window.
  const itemKey = headerItems.map((i) => i.id).join("\n")
  // Widths outlive the effect: an item folded before a re-run keeps the width it had. The effect runs again when the ⋯
  // button comes or goes, so its real width replaces the estimate.
  const measured = React.useRef({ widths: new Map<string, number>(), more: 0 })
  const overflowing = shown < headerItems.length
  React.useEffect(() => {
    const bar = topBar.current
    if (!bar || !itemKey) return
    const m = measured.current
    const ro = new ResizeObserver(() => {
      const row = bar.querySelector<HTMLElement>("[data-slot=action-rail-header-items]")
      if (!row) return
      const items = Array.from(row.querySelectorAll<HTMLElement>("[data-item]"))
      for (const el of items) if (el.offsetWidth > 0) m.widths.set(el.dataset.item ?? "", el.offsetWidth)
      const more = bar.querySelector<HTMLElement>("[data-slot=action-rail-header-more]")
      if (more && more.offsetWidth > 0) m.more = more.offsetWidth
      const style = getComputedStyle(bar)
      const gap = px(style.columnGap)
      const itemGap = px(getComputedStyle(row).columnGap)
      const rem = px(getComputedStyle(document.documentElement).fontSize) || 16
      const titleText = bar.querySelector<HTMLElement>(
        "[data-slot=action-rail-title] > span:not([data-slot]), [data-slot=action-rail-title] [data-slot=inline-edit-text]",
      )
      const titleMin = Math.min(titleText?.getBoundingClientRect().width ?? 0, TITLE_MIN_REM * rem)
      // Everything else in the bar (back, breadcrumb, actions), each with the gap before it.
      let others = 0
      for (const child of Array.from(bar.children) as HTMLElement[]) {
        const slot = child.dataset.slot
        if (slot === "action-rail-title" || slot === "action-rail-header-items" || slot === "action-rail-header-more")
          continue
        if (child.offsetWidth > 0) others += child.offsetWidth + gap
      }
      const room = bar.clientWidth - px(style.paddingLeft) - px(style.paddingRight) - titleMin - others - gap
      const need = (n: number) =>
        items
          .slice(0, n)
          .reduce((sum, el, i) => sum + (m.widths.get(el.dataset.item ?? "") ?? 0) + (i > 0 ? itemGap : 0), 0)
      let count = items.length
      if (need(count) > room) {
        // Fold: the ⋯ button takes its place (until it has been measured, a square as tall as the bar).
        const left = room - (m.more || bar.clientHeight) - gap
        count = 0
        while (count < items.length && need(count + 1) <= left) count++
      }
      setShown(count)
    })
    ro.observe(bar)
    return () => ro.disconnect()
  }, [itemKey, title, overflowing])
  const folded = headerItems.slice(shown)

  // Keyed by `id` or by place, never by label: a primary that turns from Run to Stop stays the same element, so a keyboard
  // user who pressed it keeps focus on it.
  const mod = useModKey()
  const actionButton = (a: RailAction, primaryAction: boolean, key: string, className?: string) => {
    const Icon = a.icon
    const shortcut = a.shortcut ? railShortcut(a.shortcut, mod) : null
    // Danger is Button's destructive outline on the danger tint: it reads as the alarm it raises and stays apart from the
    // solid red stop, which products keep in the same bottom corner. Disabled, it falls back to the disabled primary.
    const danger = primaryAction && a.tone === "danger" && !a.disabled
    const dangerSecondary = !primaryAction && a.tone === "danger" && !a.disabled
    const content = (
      <>
        {Icon && <Icon aria-hidden="true" />}
        {a.label}
        {/* Only where keys are pressed (a fine pointer: a mouse or trackpad beside a keyboard). The button's name stays its
            label; assistive tech reads the keys from aria-keyshortcuts. On the primary the keys take its ink. */}
        {shortcut && (
          <KbdGroup
            aria-hidden="true"
            data-slot="action-rail-shortcut"
            className={cn("hidden any-pointer-fine:inline-flex", !primaryAction && "ml-auto")}
          >
            {shortcut.shown.map((k) => (
              <Kbd
                key={k}
                className={cn(
                  primaryAction && !danger && "bg-primary-foreground/15 text-current ring-primary-foreground/20",
                )}
              >
                {k}
              </Kbd>
            ))}
          </KbdGroup>
        )}
      </>
    )
    const props = {
      // A danger secondary is Button's danger ghost: danger words, the danger tint on hover and focus, no edge.
      variant: primaryAction ? (danger ? ("outline" as const) : ("primary" as const)) : ("ghost" as const),
      tone: danger || dangerSecondary ? ("danger" as const) : ("neutral" as const),
      size: primaryAction ? ("lg" as const) : secondarySize,
      className: cn(
        primaryAction ? "w-full" : "w-full justify-start",
        danger && "bg-danger-subtle hover:bg-danger-subtle hover:ring-2",
        className,
      ),
      "aria-keyshortcuts": shortcut?.aria,
    }
    const hint = !primaryAction && a.hint ? a.hint : undefined
    const hintId = hint ? `${reasonId}-${key}` : undefined
    const button =
      a.href && !a.disabled ? (
        <Button key={key} asChild {...props} aria-describedby={hintId}>
          <Link href={a.href} onClick={a.onSelect}>
            {content}
          </Link>
        </Button>
      ) : (
        <Button
          key={key}
          {...props}
          onClick={a.onSelect}
          disabled={a.disabled}
          loading={a.loading}
          aria-describedby={primaryAction && a.disabled && a.disabledReason ? reasonId : hintId}
        >
          {content}
        </Button>
      )
    if (!hint) return button
    // The description is always on the button for assistive tech; the tooltip only shows it to a pointer or the keys.
    // Its trigger is a wrapper, so Radix's own aria-describedby does not make a reader say the hint twice.
    return (
      <React.Fragment key={key}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span data-slot="action-rail-hint" className="flex flex-col">
              {button}
            </span>
          </TooltipTrigger>
          <TooltipContent side="left" aria-hidden="true">
            {hint}
          </TooltipContent>
        </Tooltip>
        <span id={hintId} hidden>
          {hint}
        </span>
      </React.Fragment>
    )
  }

  // A header item in the bar: a ghost button (44 px, 48 in gloves), the product's own node, or its words.
  const headerItem = (item: ActionRailHeaderItem, i: number) => {
    const Icon = item.icon
    let inner = item.node
    if (!inner && (item.href || item.onSelect)) {
      const props = {
        "data-slot": "action-rail-header-action",
        variant: "ghost" as const,
        size: item.iconOnly ? ("icon" as const) : ("md" as const),
        "aria-label": item.iconOnly ? item.label : undefined,
        title: item.iconOnly ? item.label : undefined,
      }
      const content = (
        <>
          {Icon && <Icon aria-hidden="true" />}
          {!item.iconOnly && item.label}
        </>
      )
      inner =
        item.href && !item.disabled ? (
          <Button {...props} asChild>
            <Link href={item.href} onClick={item.onSelect}>
              {content}
            </Link>
          </Button>
        ) : (
          <Button {...props} onClick={item.onSelect} disabled={item.disabled}>
            {content}
          </Button>
        )
    }
    return (
      <div
        key={item.id}
        data-item={item.id}
        data-slot="action-rail-header-item"
        className={cn("flex shrink-0 items-center", i >= shown && "hidden")}
      >
        {inner ?? <span className="text-sm whitespace-nowrap text-muted-foreground">{item.label}</span>}
      </div>
    )
  }

  // A side column: a card, its head row and a body that scrolls on its own (from 1024 px).
  const column = (c: ActionRailColumn, id: string) => (
    <>
      <ActionRailColumnHeader id={id} title={c.title}>
        {c.actions}
      </ActionRailColumnHeader>
      {/* Scrolls on its own from 1024 px, fading an edge while rows are hidden past it; below, the page scrolls. */}
      <ScrollFade data-slot="action-rail-column-body" className="p-4 max-lg:overflow-visible lg:flex-1">
        {c.children}
      </ScrollFade>
    </>
  )

  // In a panel the rail is a region at its foot; on its own it is the page's complementary column.
  const RailTag = panel ? "section" : "aside"
  const railElement = (
    <RailTag
      ref={rail}
      data-slot="action-rail"
      aria-labelledby={titleId}
      className={cn(
        "z-40 flex flex-col",
        panel
          ? // Wide: pinned at the panel's foot, under a hairline, 16 px inside.
            "lg:shrink-0 lg:gap-4 lg:border-t lg:border-border lg:p-4"
          : // Wide: a panel in the column, kept in view while the content scrolls.
            "lg:sticky lg:top-2 lg:w-80 lg:shrink-0 lg:gap-4 lg:rounded-md lg:bg-card lg:p-4 lg:ring-1 lg:ring-border",
        // Phones: a floating bar 8 px from the edges and above the home indicator. The title and the buttons sit 12 px
        // in on every side; radius 24 = the button's 12 + 12.
        "max-lg:fixed max-lg:inset-x-2 max-lg:bottom-[calc(0.5rem+env(safe-area-inset-bottom))] max-lg:gap-2 max-lg:rounded-xl max-lg:bg-float max-lg:p-3 max-lg:shadow-float max-lg:ring-1 max-lg:ring-edge max-lg:backdrop-blur-xl",
      )}
    >
      {header && !panel && (
        <ActionRailColumnHeader title={header.title ?? ""} className="max-lg:hidden lg:-mx-4 lg:-mt-4">
          {header.actions}
        </ActionRailColumnHeader>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-xs text-muted-foreground max-lg:hidden">{stepLabel ?? l.stepLabel}</p>
        {/* One line at every width, so the primary never moves: cut with an ellipsis, the whole title in a tooltip. */}
        {/* On a phone the 8 px gap under it is less than the button's overhang (12 px): 4 px more keeps it off the primary. */}
        <div className={cn("flex min-h-lh items-center gap-2 text-base max-lg:text-sm", stepTrailing && "max-lg:mb-1")}>
          <StepTitle id={titleId}>{step.title}</StepTitle>
          {stepTrailing && (
            // A 44 px button on a 24 px line: the overhang is taken back, so the line keeps its height.
            <div
              data-slot="action-rail-step-trailing"
              className="-my-[calc((var(--h-md)-1lh)/2)] flex shrink-0 items-center"
            >
              {stepTrailing}
            </div>
          )}
        </div>
        {step.description && <p className="text-sm text-muted-foreground max-lg:hidden">{step.description}</p>}
      </div>

      <div className="flex items-center gap-2">
        {secondary.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label={moreLabel ?? l.moreActions}
                className="size-(--h-lg) lg:hidden"
              >
                <Ellipsis aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start">
              {secondary.map((a, i) => (
                <React.Fragment key={a.id ?? `secondary-${i}`}>
                  {/* A danger action stays danger on a phone, after a separator. */}
                  {a.tone === "danger" && i > 0 && <DropdownMenuSeparator />}
                  <DropdownMenuItem
                    asChild={!!a.href && !a.disabled}
                    disabled={a.disabled}
                    tone={a.tone === "danger" && !a.disabled ? "danger" : undefined}
                    onSelect={a.onSelect}
                    // A hint is a second line here, where no tooltip shows: the label stays the item's name.
                    aria-label={a.hint ? a.label : undefined}
                    aria-description={a.hint}
                    className={a.hint ? "h-auto min-h-(--h-md) py-2" : undefined}
                  >
                    {a.href && !a.disabled ? (
                      <Link href={a.href}>
                        {a.icon && <a.icon aria-hidden="true" />}
                        <MenuWords label={a.label} hint={a.hint} />
                      </Link>
                    ) : (
                      <>
                        {a.icon && <a.icon aria-hidden="true" />}
                        <MenuWords label={a.label} hint={a.hint} />
                      </>
                    )}
                  </DropdownMenuItem>
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {actionButton(primary, true, primary.id ?? "primary", "min-w-0 flex-1")}
      </div>
      {primary.disabled && primary.disabledReason && (
        <p id={reasonId} className="text-xs text-muted-foreground">
          {primary.disabledReason}
        </p>
      )}

      {secondary.length > 0 && (
        <div className="flex flex-col gap-1 border-t border-border pt-3 max-lg:hidden">
          {secondary.map((a, i) => actionButton(a, false, a.id ?? `secondary-${i}`))}
        </div>
      )}
    </RailTag>
  )

  const leadingElement = leading && (
    <aside
      data-slot="action-rail-leading"
      aria-labelledby={leadingId}
      // The name passed, so a selector on a deprecated one still matches while it is.
      data-width={leading.width ?? "md"}
      className={cn(
        "hidden shrink-0 flex-col rounded-md bg-card ring-1 ring-border xl:flex",
        leadingResizes ? "min-w-0 flex-1" : leadingWidths[widthOf(leading.width)],
      )}
    >
      {column(leading, leadingId)}
    </aside>
  )
  const mainElement = (
    <main
      id={mainId}
      tabIndex={-1}
      data-slot="action-rail-main"
      className={cn(
        "min-w-0 flex-1 self-stretch rounded-md bg-card p-4 ring-1 ring-border",
        workspace && "lg:overflow-y-auto lg:overscroll-contain",
      )}
    >
      {children}
    </main>
  )
  const panelElement = panel ? (
    <aside
      data-slot="action-rail-panel"
      aria-labelledby={panelId}
      className={cn(
        "flex flex-col rounded-md bg-card ring-1 ring-border",
        panelResizes ? "lg:min-w-0 lg:flex-1" : "lg:w-90 lg:shrink-0",
      )}
    >
      {column(panel, panelId)}
      {railElement}
    </aside>
  ) : (
    railElement
  )
  // The line between `main` and a resizable column: the gap itself (8 px), its grip the cue that it drags. As with the
  // sidebar's rail, the grip hides until the pointer is over the column it resizes (`column`: the panel after it, or the
  // leading column before it); on the handle it grows, dragged it is the foreground. Always shown on touch and focus.
  const handle = (className: string, column: "before" | "after") => (
    <ResizableHandle
      withHandle
      className={cn(
        "w-2 bg-transparent hover:bg-transparent data-[separator=active]:bg-transparent data-[separator=hover]:bg-transparent",
        "*:data-[slot=resizable-grip]:w-1 *:data-[slot=resizable-grip]:scale-y-50 *:data-[slot=resizable-grip]:bg-border *:data-[slot=resizable-grip]:opacity-0 *:data-[slot=resizable-grip]:ring-0",
        "*:data-[slot=resizable-grip]:transition-[height,background-color,opacity,scale] *:data-[slot=resizable-grip]:duration-(--motion-base) *:data-[slot=resizable-grip]:ease-(--ease-standard) motion-reduce:*:data-[slot=resizable-grip]:transition-none",
        column === "after"
          ? "[&:has(+*:hover)]:*:data-[slot=resizable-grip]:scale-y-100 [&:has(+*:hover)]:*:data-[slot=resizable-grip]:opacity-100"
          : "[*:hover+&]:*:data-[slot=resizable-grip]:scale-y-100 [*:hover+&]:*:data-[slot=resizable-grip]:opacity-100",
        "pointer-coarse:*:data-[slot=resizable-grip]:scale-y-100 pointer-coarse:*:data-[slot=resizable-grip]:opacity-100",
        "hover:*:data-[slot=resizable-grip]:h-12 hover:*:data-[slot=resizable-grip]:scale-y-100 hover:*:data-[slot=resizable-grip]:bg-muted-foreground hover:*:data-[slot=resizable-grip]:opacity-100",
        "focus-visible:*:data-[slot=resizable-grip]:h-12 focus-visible:*:data-[slot=resizable-grip]:scale-y-100 focus-visible:*:data-[slot=resizable-grip]:bg-foreground focus-visible:*:data-[slot=resizable-grip]:opacity-100",
        "data-[separator=active]:*:data-[slot=resizable-grip]:h-12 data-[separator=active]:*:data-[slot=resizable-grip]:scale-y-100 data-[separator=active]:*:data-[slot=resizable-grip]:bg-foreground data-[separator=active]:*:data-[slot=resizable-grip]:opacity-100",
        className,
      )}
    />
  )
  // The library limits touch to one-axis panning on the group and panels; the page keeps pinch-zoom (the handle's own
  // touch-action still stops the page panning under a drag).
  const panelClass = "flex overflow-visible! touch-auto! max-lg:contents"
  const size = (c: ActionRailColumn, start: string) => ({
    defaultSize: start,
    minSize: c.resizable?.min ?? start,
    maxSize: c.resizable?.max ?? "50%",
    groupResizeBehavior: "preserve-pixel-size" as const,
    className: panelClass,
  })

  return (
    <div
      data-slot="action-rail-shell"
      data-workspace={workspace || undefined}
      style={barHeight === null ? undefined : ({ "--action-bar": `${barHeight}px` } as React.CSSProperties)}
      className={cn(
        "flex min-h-[var(--app-shell-height,100dvh)] flex-col gap-2 bg-background p-2 text-foreground",
        // Phones: the bar's height, its 8 px from the bottom, the safe area and an 8 px gap above it.
        "max-lg:pb-[calc(var(--action-bar,8rem)+1rem+env(safe-area-inset-bottom))]",
        // A workspace fills the screen from 1024 px; its columns scroll, the page does not.
        workspace && "lg:h-[var(--app-shell-height,100dvh)]",
      )}
    >
      {/* The first Tab stop, hidden until focused; focus moves by hand, so a hash router never sees the #id. */}
      <a
        data-slot="action-rail-skip-link"
        href={`#${mainId}`}
        onClick={(e) => {
          const main = document.getElementById(mainId)
          if (!main) return
          e.preventDefault()
          main.focus()
        }}
        className="sr-only z-50 rounded-sm bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {l.skip}
      </a>
      <header
        ref={topBar}
        className="flex h-(--h-row) shrink-0 items-center gap-3 rounded-md bg-card px-4 ring-1 ring-border"
      >
        {logo && (
          // A mark, not a button (#675): no tile on hover. The link is a 44 px (48 in gloves) target with 8 px either side
          // of the mark, pulled back by 8, so the mark starts on the content's 16 px line at any width and the focus
          // outline sits evenly round it.
          <Link
            href={home}
            data-slot="action-rail-home"
            aria-label={product ?? l.home}
            title={product ?? l.home}
            className="-ml-2 flex h-(--h-md) min-w-(--h-md) shrink-0 items-center justify-center rounded-sm px-2"
          >
            {logo}
          </Link>
        )}
        {onBack && (
          <button
            data-slot="action-rail-back"
            type="button"
            aria-label={back}
            aria-keyshortcuts="ArrowLeft Escape"
            title={`${back} (← or Esc)`}
            onClick={onBack}
            className={cn(
              "flex size-(--h-md) shrink-0 press items-center justify-center rounded-sm hover:bg-accent",
              !logo && "-ml-3",
            )}
          >
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
        )}
        {breadcrumb && <div className="hidden min-w-0 shrink items-center gap-1 md:flex">{breadcrumb}</div>}
        <h1
          data-slot="action-rail-title"
          // Editable, the title truncates itself (clipping here would cut its fill and focus ring), and -ml-2 keeps its
          // words where the plain title's are.
          className={cn(
            "min-w-0 text-base font-bold",
            onTitleChange ? "-ml-2" : "truncate",
            headerItems.length > 0 && "flex-1",
          )}
        >
          {onTitleChange ? (
            <InlineEdit
              value={title}
              onValueChange={onTitleChange}
              label={l.renameTitle}
              className="text-base font-bold"
            />
          ) : (
            <span>{title}</span>
          )}
        </h1>
        {headerItems.length > 0 && (
          <div
            data-slot="action-rail-header-items"
            className={cn("flex shrink-0 items-center gap-2", shown === 0 && "hidden")}
          >
            {headerItems.map(headerItem)}
          </div>
        )}
        {folded.length > 0 && (
          <DropdownMenu>
            <DropdownMenuMoreTrigger
              data-slot="action-rail-header-more"
              aria-label={l.headerMore}
              title={l.headerMore}
              className="shrink-0"
            />
            <DropdownMenuContent align="end" className="min-w-56">
              {folded.map((item) =>
                item.href || item.onSelect ? (
                  <DropdownMenuItem
                    key={item.id}
                    asChild={!!item.href && !item.disabled}
                    disabled={item.disabled}
                    onSelect={item.onSelect}
                  >
                    {item.href && !item.disabled ? (
                      <Link href={item.href}>
                        {item.icon && <item.icon aria-hidden="true" />}
                        {item.label}
                      </Link>
                    ) : (
                      <>
                        {item.icon && <item.icon aria-hidden="true" />}
                        {item.label}
                      </>
                    )}
                  </DropdownMenuItem>
                ) : (
                  // A fact, not an action (the engine in use): read in the menu, never a stop for the arrow keys.
                  <DropdownMenuLabel
                    key={item.id}
                    className="flex items-center gap-2 font-normal text-muted-foreground"
                  >
                    {item.icon && <item.icon aria-hidden="true" className="size-4" />}
                    {item.label}
                  </DropdownMenuLabel>
                ),
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {actions && (
          <div className={cn("flex shrink-0 items-center gap-2", headerItems.length === 0 && "ml-auto")}>{actions}</div>
        )}
      </header>

      <div
        className={cn(
          "flex flex-1 items-start gap-2",
          workspace && "max-lg:flex-col max-lg:items-stretch lg:min-h-0 lg:items-stretch",
        )}
      >
        {!leadingResizes && leadingElement}
        {leadingResizes || panelResizes ? (
          <ResizablePanelGroup
            // Saved per set of columns shown, so a layout without the leading column never replaces one with it.
            autoSaveId={lg && saveId ? `${saveId}${leadingResizes && !xl ? "-lg" : ""}` : undefined}
            className="touch-auto! overflow-visible! max-lg:contents! max-lg:*:data-panel:contents! lg:min-w-0 lg:flex-1"
          >
            {leading && leadingResizes && (
              <>
                <ResizablePanel
                  id={`${groupKey}-leading`}
                  {...size(leading, "18rem")}
                  panelRef={leadingPanel}
                  // Its width while shown, not the one the narrowing window squeezed it to before it collapsed.
                  onResize={(size) => {
                    if (window.matchMedia("(min-width: 80rem)").matches) leadingWidth.current = size.inPixels
                  }}
                  // Collapsible only so it can hide below 1280 px; no drag goes far enough to collapse it.
                  collapsible
                  collapsedThreshold="100%"
                >
                  {leadingElement}
                </ResizablePanel>
                {handle("max-xl:hidden", "before")}
              </>
            )}
            <ResizablePanel id={`${groupKey}-main`} minSize="30%" className={panelClass}>
              {mainElement}
            </ResizablePanel>
            {panel && panelResizes && (
              <>
                {handle("max-lg:hidden", "after")}
                <ResizablePanel id={`${groupKey}-panel`} {...size(panel, "22.5rem")} panelRef={panelPanel}>
                  {panelElement}
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        ) : (
          mainElement
        )}
        {!panelResizes && panelElement}
      </div>
    </div>
  )
}
