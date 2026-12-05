// @syncrobotic/settings-notifications v0.73.0 · update: npx shadcn add @syncrobotic/settings-notifications --overwrite
"use client"

import * as React from "react"
import { Lock } from "lucide-react"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { Card } from "@/registry/syncrobotic/ui/card"
import { Checkbox } from "@/registry/syncrobotic/ui/checkbox"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"
import { Switch } from "@/registry/syncrobotic/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncrobotic/ui/table"

/** A way a notification reaches someone: in the app, email, a phone. */
export type NotificationChannel = { key: string; label: string }

export type NotificationEvent = {
  key: string
  label: string
  hint?: string
  /** The table it sits in, when there are `groups`. */
  group?: string
  /** The channels it can use; default all. Others show as not available. */
  channels?: string[]
  /** Channels that are always on: shown checked, locked, and never sent. */
  locked?: string[]
}

export type NotificationGroup = { key: string; title: string; description?: string }

/** Per event, per channel: on or off, as your API keeps it (`{ "team.member_joined": { email: true } }`). */
export type NotificationPreferences = Record<string, Partial<Record<string, boolean>>>

export type NotificationChange = { event: string; channel: string; enabled: boolean }

export type QuietHours = { enabled: boolean; from: string; to: string }

export type SettingsNotificationsLabels = {
  title: string
  description: string
  event: string
  alwaysOn: string
  notAvailable: string
  /** The box's name: "Emergency stop, Email". */
  box: (event: string, channel: string) => string
  lockedNote: string
  quietTitle: (from: string, to: string) => string
  quietBody: string
  saved: (event: string, channel: string, enabled: boolean) => string
  quietSaved: (enabled: boolean) => string
  readOnly: string
  /** When a code has no line in `errors`. */
  failed: string
  /** Copy per error `code`; the message is never shown. */
  errors: Record<string, string>
  data?: Partial<DataStateLabels>
}

export const defaultSettingsNotificationsLabels: SettingsNotificationsLabels = {
  title: "Notifications",
  description: "Changes save as you make them.",
  event: "Event",
  alwaysOn: "always on",
  notAvailable: "Not available",
  box: (event, channel) => `${event}, ${channel}`,
  lockedNote: "Locked boxes are always on: they carry what you must not miss.",
  quietTitle: (from, to) => `Quiet hours, ${from} to ${to}`,
  quietBody: "Holds email and phone notifications until morning. What is always on still comes through.",
  saved: (event, channel, enabled) => `${event} by ${channel}: ${enabled ? "on" : "off"}.`,
  quietSaved: (enabled) => (enabled ? "Quiet hours on." : "Quiet hours off."),
  readOnly: "You can see these settings but not change them.",
  failed: "That change did not save. It is back as it was; try again.",
  errors: {},
  data: { loading: "Loading notification settings…", error: "Notification settings did not load" },
}

export type SettingsNotificationsContentProps = {
  channels: readonly NotificationChannel[]
  events: readonly NotificationEvent[]
  /** One table per group, in this order; leave it out for one table. */
  groups?: readonly NotificationGroup[]
  preferences: NotificationPreferences
  /** One box at a time, applied at once. Reject with a `code` and the box goes back; a cancelled step-up says nothing. */
  onChange: (change: NotificationChange) => Promise<void>
  /** Leave it out to drop the quiet hours row. */
  quietHours?: QuietHours
  onQuietHoursChange?: (enabled: boolean) => Promise<void>
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  /** The values, with every box and switch disabled and `labels.readOnly` above. */
  readOnly?: boolean
  labels?: Partial<SettingsNotificationsLabels>
}

/**
 * Who hears about what, from your data: events by channel as boxes that apply at once through `onChange`, locked ones
 * always on, an optional quiet-hours switch, a data state, and refusals worded by `code`.
 */
export function SettingsNotificationsContent({
  channels,
  events,
  groups,
  preferences,
  onChange,
  quietHours,
  onQuietHoursChange,
  state = "ready",
  error,
  onRetry,
  readOnly = false,
  labels,
}: SettingsNotificationsContentProps) {
  const l = { ...defaultSettingsNotificationsLabels, ...labels }
  // A box shows its new value while the change is on its way, and goes back if it is refused.
  const [pending, setPending] = React.useState<Record<string, boolean>>({})
  const [quietPending, setQuietPending] = React.useState<boolean>()
  const [said, setSaid] = React.useState("")
  const [failure, setFailure] = React.useState<string | null>(null)
  const id = React.useId()
  const ready = state === "ready" || state === "stale"

  const run = async (fn: () => Promise<void>, done: string, settle: () => void) => {
    setFailure(null)
    try {
      await fn()
      setSaid(done)
    } catch (e) {
      if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
    } finally {
      settle()
    }
  }

  const change = (e: NotificationEvent, c: NotificationChannel, enabled: boolean) => {
    const k = `${e.key}\u0000${c.key}`
    setPending((p) => ({ ...p, [k]: enabled }))
    void run(
      () => onChange({ event: e.key, channel: c.key, enabled }),
      l.saved(e.label, c.label, enabled),
      () =>
        setPending((p) => {
          const rest = { ...p }
          delete rest[k]
          return rest
        }),
    )
  }

  const table = (list: readonly NotificationEvent[]) => (
    <Card className="@container gap-0 p-0">
      <Table bare>
        <TableHeader>
          <TableRow>
            <TableHead>{l.event}</TableHead>
            {channels.map((c) => (
              <TableHead key={c.key} className="w-14 px-1 text-center @xl:w-24 @xl:px-4">
                {c.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.map((e) => (
            <TableRow key={e.key}>
              <TableCell className="py-2 whitespace-normal">
                <span className="flex flex-col">
                  <span className="font-medium">{e.label}</span>
                  {/* On a phone the lock leads the line that explains it, not the box, so it never reaches the card's edge
                      and never sits alone under a wrapped name. */}
                  {(e.hint || e.locked?.length) && (
                    <span className="flex items-start gap-2 text-xs text-muted-foreground">
                      {!!e.locked?.length && <Lock aria-hidden="true" className="size-4 shrink-0 @xl:hidden" />}
                      {e.hint}
                    </span>
                  )}
                </span>
              </TableCell>
              {channels.map((c) => {
                if (e.channels && !e.channels.includes(c.key))
                  return (
                    <TableCell key={c.key} className="px-1 text-center text-muted-foreground @xl:px-4">
                      <span aria-hidden="true">–</span>
                      <span className="sr-only">{l.box(e.label, `${c.label}, ${l.notAvailable}`)}</span>
                    </TableCell>
                  )
                const locked = e.locked?.includes(c.key)
                const k = `${e.key}\u0000${c.key}`
                const on = locked || (k in pending ? pending[k] : !!preferences[e.key]?.[c.key])
                return (
                  <TableCell key={c.key} className="px-1 text-center @xl:px-4">
                    {/* The lock hangs to the right of the box, out of the flow, so every box stays on its column's centre line. */}
                    <span className="relative inline-flex align-middle">
                      <Checkbox
                        aria-label={`${l.box(e.label, c.label)}${locked ? `, ${l.alwaysOn}` : ""}`}
                        checked={on}
                        disabled={locked || readOnly}
                        onCheckedChange={(v) => change(e, c, v === true)}
                      />
                      {locked && (
                        <Lock
                          aria-hidden="true"
                          className="absolute top-1/2 left-full ml-1 hidden size-4 -translate-y-1/2 text-muted-foreground @xl:block"
                        />
                      )}
                    </span>
                  </TableCell>
                )
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )

  const quietOn = quietPending ?? quietHours?.enabled ?? false
  const anyLocked = events.some((e) => e.locked?.length)

  return (
    <div className="flex flex-col gap-6">
      {/* Read out only: the box itself is the visible answer. */}
      <p role="status" className="sr-only">
        {said}
      </p>
      <section aria-labelledby={`${id}-title`} className="flex flex-col gap-3">
        <SectionHeader id={`${id}-title`} title={l.title} description={l.description} />
        <Reveal open={!!failure} className="-mt-3">
          {failure && (
            <p role="alert" className="pt-3 text-sm text-danger">
              {failure}
            </p>
          )}
        </Reveal>
        {readOnly && ready && (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <Lock aria-hidden="true" className="size-4 shrink-0" />
            {l.readOnly}
          </p>
        )}
        <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
          {groups ? (
            <div className="flex flex-col gap-6">
              {groups.map((g) => {
                const list = events.filter((e) => e.group === g.key)
                return (
                  list.length > 0 && (
                    <section key={g.key} aria-labelledby={`${id}-${g.key}`} className="flex flex-col gap-3">
                      <SectionHeader id={`${id}-${g.key}`} as="h3" title={g.title} description={g.description} />
                      {table(list)}
                    </section>
                  )
                )
              })}
            </div>
          ) : (
            table(events)
          )}
          {anyLocked && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Lock aria-hidden="true" className="size-4" />
              {l.lockedNote}
            </p>
          )}
        </DataState>
      </section>

      {quietHours && ready && (
        <section
          aria-labelledby={`${id}-quiet`}
          className="flex items-start justify-between gap-6 rounded-md bg-card p-4 ring-1 ring-border"
        >
          <div className="flex flex-col gap-1">
            <h2 id={`${id}-quiet`} className="text-sm font-medium">
              {l.quietTitle(quietHours.from, quietHours.to)}
            </h2>
            <p id={`${id}-quiet-desc`} className="text-sm text-muted-foreground">
              {l.quietBody}
            </p>
          </div>
          <Switch
            aria-labelledby={`${id}-quiet`}
            aria-describedby={`${id}-quiet-desc`}
            checked={quietOn}
            disabled={readOnly || !onQuietHoursChange}
            onCheckedChange={(v) => {
              if (!onQuietHoursChange) return
              setQuietPending(v)
              void run(
                () => onQuietHoursChange(v),
                l.quietSaved(v),
                () => setQuietPending(undefined),
              )
            }}
          />
        </section>
      )}
    </div>
  )
}

export const sampleChannels: NotificationChannel[] = [
  { key: "app", label: "In app" },
  { key: "email", label: "Email" },
  { key: "push", label: "Phone" },
]

export const sampleEvents: NotificationEvent[] = [
  { key: "estop", label: "Emergency stop", hint: "Anyone stops a robot.", locked: ["app", "push"] },
  { key: "attention", label: "Robot needs attention", hint: "Stuck, low battery, lost signal." },
  { key: "failed", label: "Mission failed", hint: "A mission ends before its last checkpoint." },
  { key: "firmware", label: "Update finished", hint: "Firmware or a map reaches every robot." },
  { key: "report", label: "Weekly report", hint: "Monday 08:00, your sites only." },
]

export const samplePreferences: NotificationPreferences = {
  estop: { app: true, push: true, email: true },
  attention: { app: true, push: true },
  failed: { app: true, email: true },
  firmware: { app: true },
  report: { email: true },
}

/**
 * Who hears about what: events by channel as checkboxes that apply at once; emergency stops are locked on and say so.
 * An emergency stop always reaches the app and the phone. This is SettingsNotificationsContent on sample data.
 */
export function SettingsNotifications() {
  const [preferences, setPreferences] = React.useState(samplePreferences)
  const [quiet, setQuiet] = React.useState(true)
  return (
    <SettingsNotificationsContent
      channels={sampleChannels}
      events={sampleEvents}
      preferences={preferences}
      onChange={async ({ event, channel, enabled }) =>
        setPreferences((p) => ({ ...p, [event]: { ...p[event], [channel]: enabled } }))
      }
      quietHours={{ enabled: quiet, from: "22:00", to: "07:00" }}
      onQuietHoursChange={async (v) => setQuiet(v)}
      labels={{
        lockedNote: "Emergency stops always reach the app and your phone.",
        quietBody: "Holds email and phone notifications until morning. Emergency stops still come through.",
      }}
    />
  )
}
