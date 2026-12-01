// @syncrobotic/app-shell-mobile-tabs v0.64.0 · update: npx shadcn add @syncrobotic/app-shell-mobile-tabs --overwrite
"use client"

import * as React from "react"
import { Bell, Bot, LayoutGrid, Map as MapIcon, Search } from "lucide-react"
import { DockNav, type NavItem } from "@/registry/syncrobotic/shell/dock"
import { Tray } from "@/registry/syncrobotic/shell/tray"
import { Avatar, AvatarFallback } from "@/registry/syncrobotic/ui/avatar"
import { Button } from "@/registry/syncrobotic/ui/button"

/** Sample tabs, for a demo or a story: pass your own, each with its own `badge` count. */
export const sampleTabs: NavItem[] = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "robots", label: "Robots", icon: Bot },
  { key: "map", label: "Map", icon: MapIcon },
  { key: "events", label: "Events", icon: Bell, badge: 3 },
]

export type AppShellMobileTabsLabels = {
  /** The dock's navigation landmark. */
  nav: string
  search: (product: string) => string
  account: (name: string) => string
}

export const defaultAppShellMobileTabsLabels: AppShellMobileTabsLabels = {
  nav: "Primary",
  search: (product) => `Search ${product}`,
  account: (name) => `Account, ${name}`,
}

export type AppShellMobileTabsProps = {
  /** The product's name above the title. */
  product: string
  /** Up to four sections; each tab's `badge` is your count. */
  tabs: NavItem[]
  /** The tab shown, controlled; leave it out and the shell keeps it (`defaultTab`, else the first). */
  active?: string
  defaultTab?: string
  onTabChange?: (key: string) => void
  /** The bar's title; the active tab's label when omitted. */
  title?: string
  /** Shows a search button in the bar. */
  onSearch?: () => void
  /** Shows the person's initials in the bar, a button with `onUserClick`. */
  user?: { name: string; initials: string }
  onUserClick?: () => void
  /** More buttons in the bar, before search and the user. */
  actions?: React.ReactNode
  labels?: Partial<AppShellMobileTabsLabels>
  /** The current tab's page. */
  children: React.ReactNode
}

/**
 * A phone frame: the page title on top and up to four sections as tabs in a floating dock, in thumb reach. Anything
 * more goes in a page, not in the bar. Every tab, badge, the active tab and the user come from props.
 */
export function AppShellMobileTabs({
  product,
  tabs,
  active: activeProp,
  defaultTab,
  onTabChange,
  title,
  onSearch,
  user,
  onUserClick,
  actions,
  labels,
  children,
}: AppShellMobileTabsProps) {
  const l = { ...defaultAppShellMobileTabsLabels, ...labels }
  const [own, setOwn] = React.useState(defaultTab ?? tabs[0]?.key ?? "")
  const active = activeProp ?? own
  const current = tabs.find((t) => t.key === active) ?? tabs[0]
  // The bar's height follows its two lines of text, so it is measured: --shell-top is its bottom edge, where a sticky
  // tab row (TabsList sticky) or a product's filter bar pins under it.
  const bar = React.useRef<HTMLElement>(null)
  const [barHeight, setBarHeight] = React.useState<number | null>(null)
  React.useLayoutEffect(() => {
    const el = bar.current
    if (!el) return
    const ro = new ResizeObserver(() => setBarHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const initials = user && (
    <Avatar size="sm" aria-hidden="true">
      <AvatarFallback className="text-xs">{user.initials}</AvatarFallback>
    </Avatar>
  )
  return (
    <div
      style={barHeight === null ? undefined : ({ "--shell-top": `${barHeight}px` } as React.CSSProperties)}
      className="flex min-h-[var(--app-shell-height,100dvh)] flex-col bg-background [--shell-surface:var(--color-background)] [--shell-top:var(--h-lg)]"
    >
      <header
        ref={bar}
        className="sticky top-0 z-20 flex min-h-(--h-lg) items-center justify-between gap-3 border-b border-border bg-background px-4 py-2"
      >
        <div className="flex min-w-0 flex-col">
          <span className="text-xs text-muted-foreground">{product}</span>
          {/* An empty tab list has no current tab, so the title is left blank rather than throwing. */}
          <h1 className="truncate text-base font-bold">{title ?? current?.label}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {actions}
          {onSearch && (
            <Button variant="ghost" size="icon" aria-label={l.search(product)} onClick={onSearch}>
              <Search aria-hidden="true" />
            </Button>
          )}
          {user &&
            (onUserClick ? (
              // Named by the person, in words; the initials are hidden, so the name matches what is read.
              <Button variant="ghost" size="icon" onClick={onUserClick}>
                {initials}
                <span className="sr-only">{l.account(user.name)}</span>
              </Button>
            ) : (
              <span
                role="img"
                aria-label={l.account(user.name)}
                className="flex size-(--h-md) items-center justify-center"
              >
                {initials}
              </span>
            ))}
        </div>
      </header>
      <main className="flex-1 px-4 pt-2 pb-8">
        {children}
        {/* Room for the dock (its height, its padding and its gap to the edge), so the last row is never under it. */}
        <div aria-hidden="true" className="mt-4 h-(--h-lg)" />
      </main>
      {/* A phone's dock: on a wider screen it stays phone-wide, centred, instead of stretching four tabs across the glass. */}
      <Tray className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto max-w-md">
        <DockNav
          items={tabs}
          active={current?.key ?? ""}
          label={l.nav}
          onSelect={(k) => {
            if (activeProp === undefined) setOwn(k)
            onTabChange?.(k)
          }}
        />
      </Tray>
    </div>
  )
}
