// @syncrobotic/alarm v0.85.0 · update: npx shadcn add @syncrobotic/alarm --overwrite
"use client"

import * as React from "react"
import { CloudOff, OctagonAlert, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { usePresenceList } from "@/registry/syncrobotic/hooks/use-presence"
import { useNow } from "@/registry/syncrobotic/hooks/use-now"
import { feedback as signal } from "@/registry/syncrobotic/lib/feedback"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/syncrobotic/ui/collapsible"
import { AnimatedHeight } from "@/registry/syncrobotic/ui/reveal"
import { DiamondAlert } from "@/registry/syncrobotic/ui/robot-icons"

/**
 * ISA-18.2 / IEC 62682 priorities, each with its own shape, colour and word, so priority reads without colour vision.
 * An alarm stays until the condition clears AND someone acknowledges it; it never auto-dismisses or blinks.
 */
export type AlarmPriority = "critical" | "high" | "low"

export const alarmPriority = {
  critical: {
    icon: OctagonAlert,
    text: "text-danger",
    bar: "bg-danger",
    border: "border-danger",
    rank: 0,
  },
  high: {
    icon: TriangleAlert,
    text: "text-warning",
    bar: "bg-warning-mark",
    border: "border-warning",
    rank: 1,
  },
  low: {
    icon: DiamondAlert,
    text: "text-neutral",
    bar: "bg-neutral",
    border: "border-neutral",
    rank: 2,
  },
} as const

export type AlarmLabels = {
  critical: string
  high: string
  low: string
  unacknowledged: string
  /** Alone, or before `acknowledgedAt`: "Acknowledged 13:42". */
  acknowledged: string
  /** Cleared before anyone acknowledged it, when `clearedAt` is not given. */
  cleared: string
  /** The same with the time it cleared: "Cleared 14:07, not acknowledged". */
  clearedWhen: (time: string) => string
  acknowledge: string
  shelve: string
  unshelve: string
  /** Before the time the alarm comes back: "Shelved until 15:30". */
  shelvedUntil: string
}

export const defaultAlarmLabels: AlarmLabels = {
  critical: "Critical",
  high: "High",
  low: "Low",
  unacknowledged: "Unacknowledged",
  acknowledged: "Acknowledged",
  cleared: "Cleared, not acknowledged",
  clearedWhen: (t) => `Cleared ${t}, not acknowledged`,
  acknowledge: "Acknowledge",
  shelve: "Shelve",
  unshelve: "Unshelve",
  shelvedUntil: "Shelved until",
}

export type AlarmData = {
  id: string
  priority: AlarmPriority
  /** What happened and where: "Collision risk · Hall B". */
  title: string
  /** The robot, sensor or system that raised it. */
  source?: string
  /** When it was raised, already formatted by the app: "14:02:31". Shown first, in tabular figures. */
  time?: string
  /** The condition is still present. */
  active: boolean
  /** An operator has acknowledged it. */
  acknowledged: boolean
  /** When it was acknowledged, already formatted: "13:42". Shown as "Acknowledged 13:42". */
  acknowledgedAt?: string
  /** When the condition cleared, already formatted ("14:07"). Shown while a cleared alarm waits for acknowledgement. */
  clearedAt?: string
  /**
   * Shelved by an operator until this time, already formatted ("15:30"). A shelved alarm is out of the live list and
   * silent; the app clears this field when the time comes, and the alarm returns. Critical alarms cannot be shelved.
   */
  shelvedUntil?: string
  /** Suppressed by design: the app's logic says it does not apply now (a docked robot's "not moving"). Counted, not shown. */
  suppressed?: boolean
  /** Out of service: taken off for maintenance by an authorised person. Counted, not shown. */
  outOfService?: boolean
  /** When it was raised, in ms since the epoch. Needed only for flood detection. */
  raisedAt?: number
}

type AlarmProps = Omit<AlarmData, "id"> & {
  /** Shown while unacknowledged. Without it the alarm is read-only (for viewers). */
  onAcknowledge?: () => void
  /** Shows "Shelve" (not on critical alarms). The app asks how long, then sets `shelvedUntil`. */
  onShelve?: () => void
  /** Shows "Unshelve" on a shelved alarm. */
  onUnshelve?: () => void
  /** The corrective action, e.g. "Open camera". */
  action?: { label: string; onClick: () => void }
  labels?: Partial<AlarmLabels>
  className?: string
}

/**
 * A short last word ("3" in "Floor 3", "B" in "Hall B") held to the word before it, so it never wraps alone; and each " · "
 * held to the word before it, so a wrapped line never starts on a bare "·".
 */
const keepLastWord = (text: string) => text.replace(/ (\S{1,3})$/, "\u00a0$1").replace(/ \u00b7 /g, "\u00a0\u00b7 ")

// Light row buttons, 44 px on touch (--h-sm). Beside Acknowledge the others are ghost, so it is the only box in the row.
// The cleared bar: 8 px pills 4 px apart, masked from the bar's fill; `round` keeps the last one whole. A style, not a
// class: Tailwind's scanner does not pick up a url() in a class name.
const dashedPill: React.CSSProperties = {
  maskImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 12'%3E%3Crect width='4' height='8' rx='2'/%3E%3C/svg%3E")`,
  maskRepeat: "round",
  maskSize: "var(--spacing) calc(var(--spacing) * 3)",
}

const rowButton = "press h-(--h-sm) shrink-0 rounded-xs px-3 text-sm font-medium ring-1 ring-inset hover:bg-accent"

/**
 * ISA-18.2 alarms: three priorities with their own shape, colour and words, acknowledge and clear states, and a sorted
 * list that announces new alarms to screen readers. Alarm draws one alarm as a row: priority glyph, time, priority word,
 * title and source, state and actions. Colour only on the glyph and the word; rows are never tinted. Unacknowledged is
 * bold with a solid bar (dashed once cleared); acknowledged and shelved are quiet and say when.
 */
export function Alarm({
  priority,
  title,
  source,
  time,
  active,
  acknowledged,
  acknowledgedAt,
  clearedAt,
  shelvedUntil,
  onAcknowledge,
  onShelve,
  onUnshelve,
  action,
  labels,
  className,
}: AlarmProps) {
  const l = { ...defaultAlarmLabels, ...labels }
  const p = alarmPriority[priority]
  const Icon = p.icon
  const id = React.useId()
  // Critical alarms cannot be shelved: a stray shelvedUntil on one is ignored, here and in the list.
  const shelved = Boolean(shelvedUntil) && priority !== "critical"
  // A shelved alarm is quiet: no bar, no weight, no acknowledge; only the way back.
  const loud = !acknowledged && !shelved
  const cleared = loud && !active
  const state = shelved
    ? `${l.shelvedUntil} ${shelvedUntil}`
    : !acknowledged
      ? active
        ? l.unacknowledged
        : clearedAt
          ? l.clearedWhen(clearedAt)
          : l.cleared
      : acknowledgedAt
        ? `${l.acknowledged} ${acknowledgedAt}`
        : l.acknowledged
  return (
    <article
      data-slot="alarm"
      aria-labelledby={`${id}-title`}
      aria-describedby={[time && `${id}-time`, source && `${id}-source`, `${id}-state`].filter(Boolean).join(" ")}
      data-priority={priority}
      data-state={shelved ? "shelved" : cleared ? "cleared" : loud ? "unacknowledged" : "acknowledged"}
      className={cn("@container relative w-full animate-appear rounded-md bg-card ring-1 ring-border", className)}
    >
      {/* A pill in its own 24 px gutter, never against the card's edge: 10 px either side, as tall as the content (12 px
          from the top and bottom). Solid while the condition is present; dashed once it has cleared and only the
          acknowledgement is missing. */}
      {loud && (
        <span
          aria-hidden="true"
          data-slot="alarm-bar"
          className={cn("absolute inset-y-3 left-2.5 w-1 rounded-full", p.bar)}
          style={cleared ? dashedPill : undefined}
        />
      )}
      {/* Acknowledged, shelved or cleared, its buttons and words change: the card follows them instead of snapping. */}
      <AnimatedHeight className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 py-3 pr-4 pl-6 @xl:grid-cols-[auto_auto_minmax(0,1fr)_auto]">
        {/* A 20 px glyph on the title's 20 px first line, not the middle of a two-line block. */}
        <Icon aria-hidden="true" className={cn("col-start-1 row-start-1 size-5 shrink-0", p.text)} />
        <p
          id={`${id}-title`}
          className={cn(
            "col-start-2 row-start-1 line-clamp-2 text-sm text-pretty @xl:col-start-3",
            loud ? "font-bold" : "text-muted-foreground",
          )}
        >
          {/* Said as one string: a positioned sr-only ": " alone would be read as "High : title". */}
          <span aria-hidden="true" className={cn("mr-2 font-medium", p.text)}>
            {l[priority]}
          </span>
          <span className="sr-only">{`${l[priority]}: `}</span>
          {keepLastWord(title)}
        </p>
        {/* Narrow: one line under the title, time first. Wide: the time is its own column and the source sits under the title. */}
        <div className="col-start-2 row-start-2 mt-1 flex min-w-0 flex-wrap gap-x-2 text-xs text-muted-foreground @xl:contents">
          {time && (
            <span
              id={`${id}-time`}
              className="font-mono whitespace-nowrap tabular-nums @xl:col-start-2 @xl:row-start-1 @xl:mr-2 @xl:min-w-[8ch] @xl:text-sm"
            >
              {time}
            </span>
          )}
          {time && source && (
            <span aria-hidden="true" className="@xl:hidden">
              ·
            </span>
          )}
          {source && (
            <span id={`${id}-source`} className="min-w-0 @xl:col-start-3 @xl:row-start-2 @xl:mt-1">
              {source}
            </span>
          )}
        </div>
        {/* Narrow: state and buttons on their own line, the buttons at its end. Wide: the last column. */}
        <div className="col-start-2 row-start-3 mt-2 flex flex-wrap items-center justify-between gap-2 @xl:col-start-4 @xl:row-span-2 @xl:row-start-1 @xl:mt-0 @xl:justify-end @xl:self-center">
          {/* Next to Acknowledge, "Unacknowledged" says the button twice: the bar, the bold title and the button carry it,
              and screen readers still hear it. Cleared, acknowledged, shelved or read-only, the words show. */}
          <span
            id={`${id}-state`}
            className={cn("text-xs text-muted-foreground", loud && !cleared && onAcknowledge && "sr-only")}
          >
            {state}
          </span>
          <span className="ml-auto flex flex-wrap justify-end gap-2 empty:hidden">
            {action && (
              <button
                data-slot="alarm-action"
                type="button"
                onClick={action.onClick}
                className={cn(rowButton, "ring-transparent")}
              >
                {action.label}
              </button>
            )}
            {!shelved && onShelve && priority !== "critical" && (
              <button
                data-slot="alarm-shelve"
                type="button"
                aria-label={`${l.shelve}: ${title}`}
                onClick={onShelve}
                className={cn(rowButton, "ring-transparent")}
              >
                {l.shelve}
              </button>
            )}
            {shelved && onUnshelve && (
              <button
                data-slot="alarm-unshelve"
                type="button"
                aria-label={`${l.unshelve}: ${title}`}
                onClick={onUnshelve}
                className={cn(rowButton, "ring-border")}
              >
                {l.unshelve}
              </button>
            )}
            {loud && onAcknowledge && (
              <button
                data-slot="alarm-acknowledge"
                type="button"
                data-alarm-acknowledge=""
                aria-label={`${l.acknowledge}: ${title}`}
                onClick={onAcknowledge}
                className={cn(rowButton, "ring-input")}
              >
                {l.acknowledge}
              </button>
            )}
          </span>
        </div>
      </AnimatedHeight>
    </article>
  )
}

/** Shelved, unless it is critical: critical alarms cannot be shelved, whatever the data says. */
const isShelved = (a: AlarmData) => Boolean(a.shelvedUntil) && a.priority !== "critical"

/**
 * The live list: unacknowledged before acknowledged, then priority, then newest first (by list order). Cleared and
 * acknowledged alarms leave it, and so do shelved, suppressed and out-of-service ones (AlarmList shows those apart).
 */
export function sortAlarms<T extends AlarmData>(alarms: T[]): T[] {
  return alarms
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => (a.active || !a.acknowledged) && !isShelved(a) && !a.suppressed && !a.outOfService)
    .sort(
      (x, y) =>
        Number(x.a.acknowledged) - Number(y.a.acknowledged) ||
        alarmPriority[x.a.priority].rank - alarmPriority[y.a.priority].rank ||
        y.i - x.i,
    )
    .map(({ a }) => a)
}

/** The alarm a compact surface (the control app's island) should show: the first unacknowledged one in list order. */
export const topAlarm = <T extends AlarmData>(alarms: T[]): T | undefined =>
  sortAlarms(alarms).find((a) => !a.acknowledged)

/** Tray edge colour while an alarm is unacknowledged: critical → danger, high → warning, low → none. */
export const alarmEdge = (alarm?: AlarmData) =>
  alarm?.priority === "critical" ? "danger" : alarm?.priority === "high" ? "warning" : undefined

/** How often an unacknowledged critical alarm sounds again (ms). It repeats until someone acknowledges it. */
export const CRITICAL_REPEAT_MS = 10_000

/**
 * The live part shared by every alarm surface: buzz and sound by priority for an alarm newly live, keep sounding while a
 * critical one is unacknowledged, and announce arrivals (only the count in a flood). Shelved, suppressed and
 * out-of-service alarms stay silent. Turn `feedback` off on all but one surface per screen, so a phone buzzes once.
 */
export function useAlarmSignals(
  alarms: AlarmData[],
  {
    feedback = true,
    flooding = false,
    ready = true,
    labels,
  }: {
    feedback?: boolean
    flooding?: boolean
    /** False while the alarms are still loading: what arrives with the first load is the starting point, not news. */
    ready?: boolean
    labels?: Partial<AlarmLabels> & { many?: (n: number) => string }
  },
) {
  const live = React.useMemo(() => sortAlarms(alarms), [alarms])
  const seen = React.useRef<Set<string> | null>(null)
  const [announce, setAnnounce] = React.useState({ assertive: "", polite: "" })
  React.useEffect(() => {
    if (!ready) return
    const l = { ...defaultAlarmLabels, many: (n: number) => `${n} new alarms`, ...labels }
    const ids = new Set(live.map((a) => a.id))
    if (seen.current) {
      const fresh = live.filter((a) => a.active && !a.acknowledged && !seen.current!.has(a.id))
      const critical = fresh.some((a) => a.priority === "critical")
      if (feedback && critical) signal("alarmCritical")
      else if (feedback && fresh.some((a) => a.priority === "high")) signal("alarmHigh")
      const text = (list: AlarmData[]) => list.map((a) => `${l[a.priority]}: ${a.title}`).join(". ")
      // In a flood, or when many arrive at once: one count, not a minute of titles read aloud; assertive only for critical.
      if (fresh.length && (flooding || fresh.length > 5))
        setAnnounce(
          critical ? { assertive: l.many(fresh.length), polite: "" } : { assertive: "", polite: l.many(fresh.length) },
        )
      else if (fresh.length)
        setAnnounce({
          assertive: text(fresh.filter((a) => a.priority === "critical")),
          polite: text(fresh.filter((a) => a.priority !== "critical")),
        })
    }
    seen.current = ids
    // Labels are stable strings; signals depend only on which alarms are newly live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, ready])
  // Critical keeps sounding until acknowledged (the Alarms foundation's promise), not only once when raised.
  const ringing = feedback && ready && live.some((a) => a.priority === "critical" && a.active && !a.acknowledged)
  React.useEffect(() => {
    if (!ringing) return
    const t = setInterval(() => signal("alarmCritical"), CRITICAL_REPEAT_MS)
    return () => clearInterval(t)
  }, [ringing])
  return announce
}

/** The two live regions an alarm surface keeps mounted, so announcements are heard even when the surface is empty. */
export function AlarmAnnouncer({ announce }: { announce: { assertive: string; polite: string } }) {
  return (
    <>
      <div aria-live="assertive" className="sr-only">
        {announce.assertive}
      </div>
      <div aria-live="polite" className="sr-only">
        {announce.polite}
      </div>
    </>
  )
}

type AlarmListProps = {
  alarms: AlarmData[]
  onAcknowledge?: (id: string) => void
  /**
   * "Acknowledge all" in the header: only when you pass it, since a product may require every alarm to be read and
   * acknowledged on its own. Shown while two or more alarms it may take are unacknowledged and in view. It is called with
   * those ids only: never a critical alarm (each is acknowledged on its own row), never shelved, suppressed or
   * out-of-service ones, and the low alarms folded in a flood only while their group is open.
   */
  onAcknowledgeAll?: (ids: string[]) => void
  onShelve?: (id: string) => void
  onUnshelve?: (id: string) => void
  labels?: Partial<AlarmLabels> & {
    title?: string
    summary?: (active: number, unacknowledged: number) => string
    none?: string
    /** The header button while every unacknowledged alarm is in view. */
    acknowledgeAll?: string
    /** The same button when some are out of view (folded low alarms in a flood): "Acknowledge 2 shown". */
    acknowledgeShown?: (count: number) => string
    /** The same button while critical alarms are unacknowledged, which it leaves to their own rows: "Acknowledge 3 non-critical". */
    acknowledgeNonCritical?: (count: number) => string
    /** Announced after "Acknowledge all": "3 alarms acknowledged". */
    acknowledgedCount?: (count: number) => string
    /** Announced after one Acknowledge: "Acknowledged: Lidar fault. 2 unacknowledged." */
    acknowledgedOne?: (title: string, unacknowledged: number) => string
    /** "Shelved · 2" */
    shelvedGroup?: (count: number) => string
    /** "2 suppressed by design · 1 out of service" */
    hidden?: (suppressed: number, outOfService: number) => string
    /** The flood banner. */
    flood?: (count: number, minutes: number) => string
    /** "18 low alarms" */
    lowGroup?: (count: number) => string
    /** Announced instead of every title when many arrive at once: "23 new alarms". */
    many?: (count: number) => string
    /** Read out while the first load runs. */
    loading?: string
    /** The error with no alarms to show: it must not read as "no alarms". */
    errorEmpty?: string
    /** The error while older alarms are still shown. */
    errorStale?: string
    /** "Last updated 13:42" */
    updatedAt?: (time: string) => string
    retry?: string
  }
  /**
   * More than `count` alarms raised within `minutes` is a flood (ISA-18.2: over 10 in 10 minutes per operator). The list
   * says so, keeps critical and high on top and folds low alarms into one row. Needs `raisedAt` on the alarms.
   */
  flood?: { count: number; minutes: number }
  /** The current time in ms, for flood detection. Defaults to the clock; pass it to make a story or test stable. */
  now?: number
  /** Buzz and sound for a new critical or high alarm (the `feedback` patterns). On by default; turn off where the list is a record, not a live feed. */
  feedback?: boolean
  /**
   * Where the alarms come from. "loading": rows held by placeholders, never "No active alarms". "error": the list says it
   * could not load or update, keeps the alarms it already has (an old list beats an empty one), and offers `onRetry`.
   */
  status?: "ready" | "loading" | "error"
  onRetry?: () => void
  /** When the alarms were last loaded, shown with an error: "Last updated 13:42". */
  updatedAt?: string
  className?: string
}

// 4 px in from the list's edges and rounded (12 inside 16), so its hover has no square corner; the words stay 16 px in. The group is a
// flex column, so the row stretches to the list's width less its margin.
const groupSummary = "m-1 flex min-h-(--h-md) rounded-sm px-3 hover:bg-accent"

/**
 * The alarm list: a header with counts and "Acknowledge all", the live alarms, then shelved, suppressed and out-of-service
 * ones grouped or counted, never hidden. New critical alarms are announced assertively, others politely.
 */
export function AlarmList({
  alarms,
  onAcknowledge,
  onAcknowledgeAll,
  onShelve,
  onUnshelve,
  labels,
  flood = { count: 10, minutes: 10 },
  now,
  feedback = true,
  status: source = "ready",
  onRetry,
  updatedAt,
  className,
}: AlarmListProps) {
  const l = {
    ...defaultAlarmLabels,
    title: "Alarms",
    none: "No active alarms",
    acknowledgeAll: "Acknowledge all",
    acknowledgeShown: (n: number) => `Acknowledge ${n} shown`,
    acknowledgeNonCritical: (n: number) => `Acknowledge ${n} non-critical`,
    acknowledgedCount: (n: number) => `${n} alarm${n === 1 ? "" : "s"} acknowledged`,
    acknowledgedOne: (title: string, n: number) => `Acknowledged: ${title}. ${n} unacknowledged.`,
    shelvedGroup: (n: number) => `Shelved · ${n}`,
    hidden: (sup: number, oos: number) =>
      [sup && `${sup} suppressed by design`, oos && `${oos} out of service`].filter(Boolean).join(" · "),
    flood: (n: number, m: number) =>
      `Alarm flood: ${n} alarms in ${m} min. Critical and high first; low alarms are grouped.`,
    lowGroup: (n: number) => `${n} low alarm${n === 1 ? "" : "s"}`,
    many: (n: number) => `${n} new alarms`,
    loading: "Loading alarms",
    errorEmpty: "Could not load alarms. There may be alarms you cannot see here.",
    errorStale: "Could not update alarms. This list may be out of date.",
    updatedAt: (t: string) => `Last updated ${t}`,
    retry: "Try again",
    ...labels,
  }
  const loading = source === "loading" && alarms.length === 0
  const failed = source === "error"
  const headingId = React.useId()
  const heading = React.useRef<HTMLHeadingElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const shown = React.useMemo(() => sortAlarms(alarms), [alarms])
  // A cleared alarm fades out (disappear, --motion-fast) instead of vanishing from under the operator's finger.
  const { rendered, done } = usePresenceList(shown, (a) => a.id)
  const unack = shown.filter((a) => !a.acknowledged).length
  const shelved = alarms.filter((a) => isShelved(a) && (a.active || !a.acknowledged))
  const suppressed = alarms.filter((a) => a.suppressed && a.active).length
  const outOfService = alarms.filter((a) => a.outOfService && (a.active || !a.acknowledged)).length
  // The clock moves on (every 30 s), so a flood ends when its alarms age out of the window. Null until hydrated: the
  // server's clock is not the browser's, so the server and the first render in the browser both count no flood.
  const clock = useNow(now === undefined ? 30_000 : null)
  const at = now ?? clock
  // Only live alarms count: acknowledged-and-cleared, shelved, suppressed and out-of-service ones are not annunciating.
  const recent =
    at === null ? 0 : shown.filter((a) => a.raisedAt !== undefined && at - a.raisedAt <= flood.minutes * 60_000).length
  const flooding = recent > flood.count
  // In a flood, unacknowledged low alarms fold into one row so critical and high stay in view.
  const folded = flooding ? rendered.filter(({ item: a }) => a.priority === "low" && !a.acknowledged) : []
  const open = folded.length ? rendered.filter((r) => !folded.includes(r)) : rendered
  const [lowOpen, setLowOpen] = React.useState(false)

  // Acknowledge all takes only what the operator can see: the live rows, and the folded low ones while their group is open.
  // Never a critical alarm: each one is read and acknowledged on its own row (ISA-18.2).
  const inViewRows = [...open, ...(lowOpen ? folded : [])].filter((r) => !r.leaving && !r.item.acknowledged)
  const inView = inViewRows.filter((r) => r.item.priority !== "critical").map((r) => r.item.id)
  const criticalLeft = inViewRows.some((r) => r.item.priority === "critical")
  const [status, setStatus] = React.useState("")

  // After an Acknowledge button leaves (its alarm was acknowledged), focus goes to the next one, or to the heading,
  // so a keyboard user is never dropped at the top of the page.
  const refocus = React.useRef(false)
  React.useEffect(() => {
    if (!refocus.current) return
    if (document.activeElement && document.activeElement !== document.body) return
    refocus.current = false
    const next = listRef.current?.querySelector<HTMLElement>("[data-alarm-acknowledge]")
    ;(next ?? heading.current)?.focus()
  }, [shown])

  const row = ({ item: a, leaving }: (typeof rendered)[number]) => (
    <li
      key={a.id}
      aria-hidden={leaving || undefined}
      className={leaving ? "animate-disappear" : undefined}
      onAnimationEnd={(e) => leaving && e.target === e.currentTarget && done(a.id)}
    >
      <Alarm
        {...a}
        labels={labels}
        className="rounded-none bg-transparent ring-0"
        onAcknowledge={
          onAcknowledge
            ? () => {
                refocus.current = true
                onAcknowledge(a.id)
                setStatus(l.acknowledgedOne(a.title, Math.max(0, unack - 1)))
              }
            : undefined
        }
        onShelve={onShelve ? () => onShelve(a.id) : undefined}
      />
    </li>
  )
  const active = shown.filter((a) => a.active).length
  const summary = labels?.summary?.(active, unack) ?? `${active} active · ${unack} unacknowledged`
  const hidden = suppressed > 0 || outOfService > 0

  const announce = useAlarmSignals(alarms, { feedback, flooding, labels, ready: !loading })

  return (
    <section
      data-slot="alarm-list"
      data-status={source}
      aria-labelledby={headingId}
      aria-busy={loading || undefined}
      className={cn("@container w-full overflow-hidden rounded-md bg-card ring-1 ring-border", className)}
    >
      {/* The button keeps the title's line; on a narrow panel the counts go under the title rather than the button under everything. */}
      <div className="flex min-h-(--h-row) items-center justify-between gap-3 border-b border-border px-4 py-2">
        <div className="flex min-w-0 flex-col @md:flex-row @md:flex-wrap @md:items-baseline @md:gap-x-2">
          {/* Focusable from script only: where focus lands when the last Acknowledge button goes. */}
          <h2 id={headingId} ref={heading} tabIndex={-1} className="text-sm font-medium">
            {l.title}
          </h2>
          {/* Each part keeps its words together, so a narrow header breaks between "3 active ·" and "2 unacknowledged". */}
          <span
            className={cn(
              "text-xs text-muted-foreground tabular-nums",
              (loading || (failed && alarms.length === 0)) && "hidden",
            )}
          >
            {summary.split(" · ").map((part, i, all) => (
              <React.Fragment key={i}>
                <span className="whitespace-nowrap">
                  {part}
                  {i < all.length - 1 && " ·"}
                </span>
                {i < all.length - 1 && " "}
              </React.Fragment>
            ))}
          </span>
        </div>
        {onAcknowledgeAll && inView.length >= 2 && (
          <button
            data-slot="alarm-acknowledge-all"
            type="button"
            onClick={() => {
              onAcknowledgeAll(inView)
              setStatus(l.acknowledgedCount(inView.length))
              // The button leaves with the alarms it acknowledged; the heading keeps the keyboard in the list.
              heading.current?.focus()
            }}
            className={cn(rowButton, "ring-input")}
          >
            {/* Honest about its reach: with critical alarms left to their rows, or alarms folded out of view, it says how many it will take. */}
            {criticalLeft
              ? l.acknowledgeNonCritical(inView.length)
              : inView.length < unack
                ? l.acknowledgeShown(inView.length)
                : l.acknowledgeAll}
          </button>
        )}
      </div>
      {flooding && (
        <p className="flex items-start gap-2 border-b border-border bg-warning-subtle px-4 py-3 text-sm">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
          <span className="font-medium">{l.flood(recent, flood.minutes)}</span>
        </p>
      )}
      {failed && (
        // A tint, not solid red (solid red is the emergency stop's). Said once, as an alert: the operator must know the list cannot be trusted.
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2 border-b border-border bg-danger-subtle px-4 py-3 text-sm"
        >
          <CloudOff aria-hidden="true" className="size-4 shrink-0 text-danger" />
          <span className="min-w-0 flex-1">
            <span className="font-medium">{alarms.length ? l.errorStale : l.errorEmpty}</span>
            {updatedAt && <span className="block text-xs text-muted-foreground">{l.updatedAt(updatedAt)}</span>}
          </span>
          {onRetry && (
            <button data-slot="alarm-retry" type="button" onClick={onRetry} className={cn(rowButton, "ring-input")}>
              {l.retry}
            </button>
          )}
        </div>
      )}
      {loading ? (
        // Placeholders in the rows' own shape; never "No active alarms" before the alarms are known.
        <ul aria-hidden="true" className="divide-y divide-border">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex min-h-(--h-row) items-center gap-3 px-4 py-3">
              <span className="size-5 shrink-0 animate-breath rounded-xs bg-track" />
              <span className="h-3 w-12 animate-breath rounded-xs bg-track" />
              <span className="h-3 w-1/2 animate-breath rounded-xs bg-track" />
            </li>
          ))}
        </ul>
      ) : rendered.length === 0 ? (
        !failed && <p className="px-4 py-4 text-sm text-muted-foreground">{l.none}</p>
      ) : (
        open.length > 0 && (
          <ul ref={listRef} className="divide-y divide-border">
            {open.map(row)}
          </ul>
        )
      )}
      {folded.length > 0 && (
        <Collapsible open={lowOpen} onOpenChange={setLowOpen} className="flex flex-col border-t border-border">
          <CollapsibleTrigger className={groupSummary}>{l.lowGroup(folded.length)}</CollapsibleTrigger>
          <CollapsibleContent className="pt-0">
            <ul className="divide-y divide-border border-t border-border">{folded.map(row)}</ul>
          </CollapsibleContent>
        </Collapsible>
      )}
      {/* Not live, never hidden silently: shelved alarms in their group, the others counted. */}
      {(shelved.length > 0 || hidden) && (
        // Set apart by its divider, not a grey band, whose top corners would be square inside the rounded list.
        <div className="border-t border-border">
          {shelved.length > 0 && (
            <Collapsible className="flex flex-col">
              <CollapsibleTrigger className={groupSummary}>{l.shelvedGroup(shelved.length)}</CollapsibleTrigger>
              <CollapsibleContent className="pt-0">
                <ul className="divide-y divide-border border-y border-border bg-card">
                  {shelved.map((a) => (
                    <li key={a.id}>
                      <Alarm
                        {...a}
                        labels={labels}
                        className="rounded-none bg-transparent ring-0"
                        onUnshelve={onUnshelve ? () => onUnshelve(a.id) : undefined}
                      />
                    </li>
                  ))}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          )}
          {hidden && <p className="px-4 py-3 text-xs text-muted-foreground">{l.hidden(suppressed, outOfService)}</p>}
        </div>
      )}
      <AlarmAnnouncer announce={announce} />
      <p role="status" className="sr-only">
        {loading ? l.loading : status}
      </p>
    </section>
  )
}
