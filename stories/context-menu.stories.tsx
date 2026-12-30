import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ArrowRight, Bot, Download, Pause, Play, Route, Trash2 } from "lucide-react"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  type ContextMenuAnchor,
} from "@/registry/syncrobotic/ui/context-menu"
import { Kbd, KbdGroup } from "@/registry/syncrobotic/ui/kbd"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuMoreTrigger,
  DropdownMenuTrigger,
} from "@/registry/syncrobotic/ui/dropdown-menu"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/registry/syncrobotic/ui/item"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncrobotic/ui/select"
import { StatusGlyph, type Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Toaster, toast } from "@/registry/syncrobotic/ui/toast"

const meta: Meta = { title: "Overlays/Context menu" }
export default meta
type S = StoryObj

type Robot = { id: string; name: string; site: string; state: "Patrolling" | "Paused" | "Offline" }
const fleet: Robot[] = [
  { id: "7F3A", name: "Patrol dog 7F3A", site: "Warehouse 2", state: "Patrolling" },
  { id: "4D21", name: "Patrol dog 4D21", site: "Warehouse 2", state: "Paused" },
  { id: "2B10", name: "Patrol dog 2B10", site: "Loading bay", state: "Offline" },
]
const glyph: Record<Robot["state"], Status> = { Patrolling: "active", Paused: "normal", Offline: "offline" }

/**
 * One list of actions, drawn into whichever menu asks: the ⋯ button's dropdown and the row's context menu always offer the
 * same things, so the context menu is only ever a shortcut.
 */
type MenuParts = {
  Item: React.ComponentType<{
    destructive?: boolean
    disabled?: boolean
    onSelect?: () => void
    children: React.ReactNode
  }>
  Label: React.ComponentType<{ children: React.ReactNode }>
  Separator: React.ComponentType
}
function RobotActions({
  robot,
  parts: P,
  onToggle,
  onRemove,
}: {
  robot: Robot
  parts: MenuParts
  onToggle: () => void
  onRemove: () => void
}) {
  const paused = robot.state === "Paused"
  return (
    <>
      <P.Label>
        {robot.name} · {robot.state}
      </P.Label>
      <P.Item>
        <ArrowRight aria-hidden="true" /> Open
      </P.Item>
      <P.Item disabled={robot.state === "Offline"}>
        <Route aria-hidden="true" /> Assign mission…
      </P.Item>
      <P.Item disabled={robot.state === "Offline"} onSelect={onToggle}>
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />} {paused ? "Resume" : "Pause"}
      </P.Item>
      <P.Separator />
      <P.Item destructive onSelect={onRemove}>
        <Trash2 aria-hidden="true" /> Remove from fleet
      </P.Item>
    </>
  )
}
const dropdownParts: MenuParts = { Item: DropdownMenuItem, Label: DropdownMenuLabel, Separator: DropdownMenuSeparator }
const contextParts: MenuParts = { Item: ContextMenuItem, Label: ContextMenuLabel, Separator: ContextMenuSeparator }

function RobotList() {
  const [robots, setRobots] = React.useState(fleet)
  const toggle = (id: string) =>
    setRobots((rs) =>
      rs.map((r) => (r.id === id ? { ...r, state: r.state === "Paused" ? "Patrolling" : "Paused" } : r)),
    )
  // A removal can be undone: the robot goes back where it was.
  const remove = (id: string) => {
    const at = robots.findIndex((r) => r.id === id)
    const robot = robots[at]
    if (!robot) return
    setRobots((rs) => rs.filter((r) => r.id !== id))
    toast({
      title: `${robot.name} removed from the fleet`,
      action: { label: "Undo", onClick: () => setRobots((rs) => [...rs.slice(0, at), robot, ...rs.slice(at)]) },
    })
  }
  if (robots.length === 0)
    return (
      <div className="flex flex-col items-start gap-3 rounded-md bg-card p-4 text-sm ring-1 ring-border">
        <Toaster />
        <p className="text-muted-foreground">
          No robots on these sites. Removed robots can be added again from Commissioning.
        </p>
        <Button variant="outline" onClick={() => setRobots(fleet)}>
          Add the 3 robots back
        </Button>
      </div>
    )
  return (
    <>
      <Toaster />
      <ItemGroup className="max-w-xl rounded-md bg-card p-1 ring-1 ring-border">
        {robots.map((r) => (
          <ContextMenu key={r.id}>
            {/* The row opens the context menu; Shift+F10 on its link or button opens it too, so the row needs no Tab stop of its own. */}
            <ContextMenuTrigger asChild>
              <Item role="listitem">
                <ItemMedia>
                  <Bot aria-hidden="true" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>
                    <a
                      href={`#robots/${r.id}`}
                      className="relative truncate underline-offset-4 hover:underline any-pointer-coarse:-my-3 any-pointer-coarse:min-w-(--h-md) any-pointer-coarse:py-3"
                    >
                      {r.name}
                    </a>
                  </ItemTitle>
                  <ItemDescription className="flex items-center gap-2">
                    <StatusGlyph status={glyph[r.state]} /> {r.state} · {r.site}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  {/* The visible way to the same actions. Without it, nobody would know they are there, and a mouse-less tablet could not reach them. */}
                  <DropdownMenu modal={false}>
                    <DropdownMenuMoreTrigger name={r.name} />
                    <DropdownMenuContent align="end">
                      <RobotActions
                        robot={r}
                        parts={dropdownParts}
                        onToggle={() => toggle(r.id)}
                        onRemove={() => remove(r.id)}
                      />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </ItemActions>
              </Item>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <RobotActions
                robot={r}
                parts={contextParts}
                onToggle={() => toggle(r.id)}
                onRemove={() => remove(r.id)}
              />
            </ContextMenuContent>
          </ContextMenu>
        ))}
      </ItemGroup>
    </>
  )
}

/** Right-click a robot (or press and hold on a touch screen) for Open, Assign mission, Pause and Remove. The ⋯ button offers the same actions. */
export const ContextMenuDefault: S = { render: () => <RobotList /> }

const columns = ["Robot", "Site", "Battery", "Firmware"] as const

function EventView() {
  const [shown, setShown] = React.useState<string[]>(["Robot", "Site", "Battery"])
  const [group, setGroup] = React.useState("robot")
  const toggle = (c: string) => setShown((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]))
  return (
    <div className="flex max-w-xl flex-col gap-3">
      {/* The visible controls: the same columns, grouping and exports as the context menu. */}
      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Columns</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Show columns</DropdownMenuLabel>
            {columns.map((c) => (
              <DropdownMenuCheckboxItem
                key={c}
                checked={shown.includes(c)}
                onCheckedChange={() => toggle(c)}
                onSelect={(e) => e.preventDefault()}
              >
                {c}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Select value={group} onValueChange={setGroup}>
          <SelectTrigger aria-label="Group by" className="basis-full sm:w-40 sm:basis-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="robot">By robot</SelectItem>
            <SelectItem value="site">By site</SelectItem>
            <SelectItem value="none">No grouping</SelectItem>
          </SelectContent>
        </Select>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Download aria-hidden="true" /> Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>CSV, 24 events</DropdownMenuItem>
            <DropdownMenuItem>JSON, 24 events</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          {/* Focusable, so Shift+F10 or the Menu key can open the menu from the keyboard. */}
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable so Shift+F10 or the Menu key can open the context menu */}
          <div tabIndex={0} className="flex flex-col gap-1 rounded-md bg-card p-4 text-sm ring-1 ring-border">
            <p className="font-medium">24 events this week</p>
            <p className="text-muted-foreground">
              Grouped {group === "none" ? "by nothing" : `by ${group}`}; showing{" "}
              {shown.length ? shown.join(", ") : "no columns"}. Right-click here for the same options.
            </p>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuLabel>Show columns</ContextMenuLabel>
          {columns.map((c) => (
            <ContextMenuCheckboxItem key={c} checked={shown.includes(c)} onCheckedChange={() => toggle(c)}>
              {c}
            </ContextMenuCheckboxItem>
          ))}
          <ContextMenuSeparator />
          <ContextMenuLabel>Group by</ContextMenuLabel>
          <ContextMenuRadioGroup value={group} onValueChange={setGroup}>
            <ContextMenuRadioItem value="robot">Robot</ContextMenuRadioItem>
            <ContextMenuRadioItem value="site">Site</ContextMenuRadioItem>
            <ContextMenuRadioItem value="none">No grouping</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuSeparator />
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Download aria-hidden="true" /> Export
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>CSV, 24 events</ContextMenuItem>
              <ContextMenuItem>JSON, 24 events</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  )
}

/** Ticks (columns), one-of-several (group by) and a submenu (export). Each choice is also in the toolbar above the list. */
export const ContextMenuWithOptions: S = { render: () => <EventView /> }

type Shape = { id: string; label: string; x: number; y: number; w: number; h: number }
const shapes: Shape[] = [
  { id: "1", label: "Person 1", x: 24, y: 24, w: 120, h: 96 },
  { id: "2", label: "Forklift 2", x: 200, y: 64, w: 150, h: 110 },
]

function AnnotationCanvas() {
  const [menu, setMenu] = React.useState<{ shape: Shape; at: ContextMenuAnchor } | null>(null)
  const [excluded, setExcluded] = React.useState<{ x: number; y: number }[]>([])
  const [locked, setLocked] = React.useState(false)
  const [kind, setKind] = React.useState("box")
  const openFromKeys = (e: React.KeyboardEvent<HTMLButtonElement>, shape: Shape) => {
    if (e.key !== "ContextMenu" && !(e.shiftKey && e.key === "F10")) return
    e.preventDefault()
    setMenu({ shape, at: e.currentTarget.getBoundingClientRect() })
  }
  return (
    <div className="flex max-w-xl flex-col gap-3 text-sm">
      <p className="text-muted-foreground">
        Right-click a shape for its menu, at the pointer. Right-click the background to exclude that point: no menu.
        Shift+F10 or the Menu key on a focused shape opens the menu below it.
      </p>
      <div
        data-testid="canvas"
        className="relative h-56 overflow-hidden rounded-md bg-muted ring-1 ring-border"
        onContextMenu={(e) => {
          e.preventDefault()
          const r = e.currentTarget.getBoundingClientRect()
          const shape = shapes.find((s) => (e.target as HTMLElement).dataset.shape === s.id)
          if (shape) setMenu({ shape, at: { x: e.clientX, y: e.clientY } })
          else setExcluded((p) => [...p, { x: e.clientX - r.left, y: e.clientY - r.top }])
        }}
      >
        {shapes.map((s) => (
          <button
            key={s.id}
            data-shape={s.id}
            className="absolute rounded-sm bg-primary/10 text-xs ring-2 ring-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            style={{ left: s.x, top: s.y, width: s.w, height: s.h }}
            onKeyDown={(e) => openFromKeys(e, s)}
          >
            {s.label}
          </button>
        ))}
        {excluded.map((p, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute size-2 -translate-1/2 rounded-2xs bg-danger"
            style={{ left: p.x, top: p.y }}
          />
        ))}
      </div>
      <p className="text-muted-foreground" aria-live="polite">
        {excluded.length} points excluded.
      </p>
      <ContextMenu open={menu !== null} anchor={menu?.at} onOpenChange={(o) => !o && setMenu(null)}>
        <ContextMenuContent>
          <ContextMenuLabel>{menu?.shape.label}</ContextMenuLabel>
          <ContextMenuItem>
            Copy
            <ContextMenuShortcut>
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>C</Kbd>
              </KbdGroup>
            </ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuCheckboxItem checked={locked} onCheckedChange={setLocked}>
            Locked
            <ContextMenuShortcut>
              <Kbd>L</Kbd>
            </ContextMenuShortcut>
          </ContextMenuCheckboxItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>Shape</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuRadioGroup value={kind} onValueChange={setKind}>
                <ContextMenuRadioItem value="box">Box</ContextMenuRadioItem>
                <ContextMenuRadioItem value="polygon">Polygon</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem destructive>
            <Trash2 aria-hidden="true" /> Delete
            <ContextMenuShortcut>
              <Kbd>Del</Kbd>
            </ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  )
}

/**
 * `open` and `anchor`: the caller decides per event whether a menu opens, and where: at the pointer, or below a focused
 * shape for Shift+F10 and the Menu key. Right-click on the background excludes a point and opens nothing.
 */
export const ContextMenuAtAPoint: S = { render: () => <AnnotationCanvas /> }

function ShortcutColumn() {
  const [grid, setGrid] = React.useState(true)
  const [tool, setTool] = React.useState("box")
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable so Shift+F10 or the Menu key can open the context menu */}
        <div tabIndex={0} data-testid="area" className="max-w-xl rounded-md bg-card p-4 text-sm ring-1 ring-border">
          Right-click here: one column of shortcuts across items, ticks and one-of-several.
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>
          Undo
          <ContextMenuShortcut>
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>Z</Kbd>
            </KbdGroup>
          </ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
          Show grid
          <ContextMenuShortcut>
            <Kbd>G</Kbd>
          </ContextMenuShortcut>
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuLabel>Tool</ContextMenuLabel>
        <ContextMenuRadioGroup value={tool} onValueChange={setTool}>
          <ContextMenuRadioItem value="box">
            Box
            <ContextMenuShortcut>
              <Kbd>B</Kbd>
            </ContextMenuShortcut>
          </ContextMenuRadioItem>
          <ContextMenuRadioItem value="polygon">
            Polygon
            <ContextMenuShortcut>
              <Kbd>P</Kbd>
            </ContextMenuShortcut>
          </ContextMenuRadioItem>
        </ContextMenuRadioGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

/** Shortcuts as Kbd caps line up in one column on every row; ticks sit in the leading slot. */
export const ContextMenuShortcutColumn: S = { render: () => <ShortcutColumn /> }

/** The same menu shown open (anchored at a point), so its ticks, words and shortcut column are seen at rest. */
function ShortcutColumnOpen() {
  const [open, setOpen] = React.useState(true)
  return (
    <ContextMenu open={open} onOpenChange={setOpen} anchor={{ x: 40, y: 40 }}>
      <ContextMenuContent>
        <ContextMenuItem>
          Undo
          <ContextMenuShortcut>
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>Z</Kbd>
            </KbdGroup>
          </ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuCheckboxItem checked>
          Show grid
          <ContextMenuShortcut>
            <Kbd>G</Kbd>
          </ContextMenuShortcut>
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuLabel>Tool</ContextMenuLabel>
        <ContextMenuRadioGroup value="box">
          <ContextMenuRadioItem value="box">
            Box
            <ContextMenuShortcut>
              <Kbd>B</Kbd>
            </ContextMenuShortcut>
          </ContextMenuRadioItem>
          <ContextMenuRadioItem value="polygon">
            Polygon
            <ContextMenuShortcut>
              <Kbd>P</Kbd>
            </ContextMenuShortcut>
          </ContextMenuRadioItem>
        </ContextMenuRadioGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
export const ContextMenuShortcutColumnOpen: S = { render: () => <ShortcutColumnOpen /> }
