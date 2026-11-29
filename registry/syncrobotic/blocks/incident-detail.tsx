// @syncrobotic/incident-detail v0.59.0 · update: npx shadcn add @syncrobotic/incident-detail --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { useNow } from "@/registry/syncrobotic/hooks/use-now"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import type { ListPage } from "@/registry/syncrobotic/lib/list-query"
import { formatAbsolute, formatDuration, toTime } from "@/registry/syncrobotic/lib/relative-time"
import { StatusEyebrow } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind, type DataStateLabels } from "@/registry/syncrobotic/ui/data-state"
import { DescriptionList } from "@/registry/syncrobotic/ui/description-list"
import { Field } from "@/registry/syncrobotic/ui/field"
import { LoadMore } from "@/registry/syncrobotic/ui/load-more"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncrobotic/ui/select"
import { Stepper, StepperItem } from "@/registry/syncrobotic/ui/stepper"
import { Textarea } from "@/registry/syncrobotic/ui/textarea"
import { Timeline, TimelineItem } from "@/registry/syncrobotic/ui/timeline"

export type IncidentPhase = "declared" | "investigating" | "monitoring" | "resolved"

export type IncidentRecord = {
  id: string
  title: string
  severity: 1 | 2 | 3
  state: IncidentPhase
  owner?: string | null
  /** ISO 8601. */
  startedAt: string
  site?: string
  robots?: string
  /** The alarm it was declared from, as the alarm reads. */
  fromAlarm?: string
  /** One line under the facts: what the rest of the site is doing. */
  note?: string
}

export type IncidentUpdate = {
  id: string
  /** ISO 8601. */
  at: string
  who: string
  text: string
  /** The state this update moved it to. */
  state?: IncidentPhase
}

export type IncidentDetailLabels = {
  severity: Record<1 | 2 | 3, string>
  phases: Record<IncidentPhase, string>
  post: string
  nextState: string
  postButton: string
  /** Why Post is off while the update is empty. */
  postEmpty: string
  updates: string
  /** The title of an update that moved the state: "Kai Chen · moved to Investigating". */
  moved: (who: string, state: string) => string
  facts: string
  owner: string
  nobody: string
  started: string
  /** The start and how long ago: "27 Nov, 21:46 · 38 min". */
  startedValue: (at: string, duration: string) => string
  site: string
  robots: string
  fromAlarm: string
  denied: string
  failed: string
  errors: Record<string, string>
  data?: Partial<DataStateLabels>
}

export const defaultIncidentDetailLabels: IncidentDetailLabels = {
  severity: { 1: "Sev 1 · stops work", 2: "Sev 2 · slows work", 3: "Sev 3 · a nuisance" },
  phases: { declared: "Declared", investigating: "Investigating", monitoring: "Monitoring", resolved: "Resolved" },
  post: "Post an update",
  nextState: "State after this update",
  postButton: "Post update",
  postEmpty: "Write what changed first.",
  updates: "Updates",
  moved: (who, state) => `${who} · moved to ${state}`,
  facts: "Incident facts",
  owner: "Owner",
  nobody: "Nobody",
  started: "Started",
  startedValue: (at, duration) => (duration ? `${at} · ${duration}` : at),
  site: "Site",
  robots: "Robots affected",
  fromAlarm: "From alarm",
  denied: "You need the incidents:write permission. A project admin can grant it.",
  failed: "The update was not posted. Nothing was changed; try again.",
  errors: {},
}

const phases: IncidentPhase[] = ["declared", "investigating", "monitoring", "resolved"]
const sevTone: Record<IncidentRecord["severity"], Status> = { 1: "danger", 2: "warning", 3: "normal" }

export type IncidentDetailContentProps = {
  incident?: IncidentRecord | null
  /** The newest updates first, and the server's count of all of them. */
  updates: ListPage<IncidentUpdate>
  /** Fetches the next older batch; the button shows while `updates.total` is more than in hand. */
  onLoadOlder?: () => void | Promise<void>
  loadingOlder?: boolean
  /** Posts the update and moves the state with it; run it through your step-up if your API asks. */
  onPost?: (update: { text: string; state: IncidentPhase }) => Promise<void>
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { write?: string }
  /** A viewer without the write permission sees the form with Post `disabled` and the reason (default), or no form. */
  denied?: "disabled" | "hidden"
  /** ms since the epoch, for how long it has been open; the clock when omitted. */
  now?: number
  locale?: string
  timeZone?: string
  labels?: Partial<IncidentDetailLabels>
}

/**
 * One incident as your data draws it: state as steps, the facts, updates newest first with older ones on request, and
 * posting an update that can move it on, as a promise. Nothing here stops a robot; the dock does that.
 */
export function IncidentDetailContent({
  incident,
  updates,
  onLoadOlder,
  loadingOlder = false,
  onPost,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  denied = "disabled",
  now: nowProp,
  locale,
  timeZone,
  labels,
}: IncidentDetailContentProps) {
  const l = { ...defaultIncidentDetailLabels, ...labels }
  const mayWrite = can ? can(permissions?.write ?? "incidents:write") : true
  const clock = useNow(nowProp === undefined ? 30_000 : null)
  const now = nowProp ?? clock
  const reasonId = React.useId()
  const [text, setText] = React.useState("")
  const [next, setNext] = React.useState<IncidentPhase | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [failure, setFailure] = React.useState<string | null>(null)
  const current = incident?.state ?? "declared"
  const nextState = next ?? (current === "declared" ? "investigating" : current)

  // An empty update says nothing: Post stays off until there is text, and the reason sits beside it.
  const empty = !text.trim()
  const post = async (e: React.FormEvent) => {
    e.preventDefault()
    if (empty || !onPost || !mayWrite) return
    setBusy(true)
    setFailure(null)
    try {
      await onPost({ text: text.trim(), state: nextState })
      setText("")
      setNext(null)
    } catch (err) {
      // A cancelled step-up posted nothing: keep the text and say nothing.
      if (!isStepUpCancelled(err)) setFailure(l.errors[errorCodeOf(err) ?? ""] ?? l.failed)
    } finally {
      setBusy(false)
    }
  }

  const when = (iso: string) => formatAbsolute(iso, { locale, timeZone })
  const started = incident ? toTime(incident.startedAt) : null
  const age = started !== null && now !== null ? formatDuration(Math.max(0, now - started), { locale }) : ""

  return (
    <DataState state={state === "ready" && !incident ? "loading" : state} error={error} onRetry={onRetry} labels={l.data}>
      {incident && (
        <div data-slot="incident-detail" className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-1">
              <StatusEyebrow status={sevTone[incident.severity]}>{l.severity[incident.severity]}</StatusEyebrow>
              <h2 className="text-base font-bold">{incident.title}</h2>
            </div>
            <Stepper value={phases.indexOf(current) + 1} size="sm">
              {phases.map((s) => (
                <StepperItem key={s} title={l.phases[s]} />
              ))}
            </Stepper>

            {onPost && (mayWrite || denied === "disabled") && (
              <form noValidate onSubmit={(e) => void post(e)} className="flex flex-col gap-3 rounded-md bg-card p-4 ring-1 ring-border">
                <Field label={l.post}>
                  <Textarea rows={3} value={text} disabled={!mayWrite} onChange={(e) => setText(e.target.value)} />
                </Field>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <Field label={l.nextState} className="w-56">
                    <Select value={nextState} onValueChange={(v) => setNext(v as IncidentPhase)} disabled={!mayWrite}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {phases.slice(1).map((s) => (
                          <SelectItem key={s} value={s}>
                            {l.phases[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    {empty && mayWrite && (
                      <span id={reasonId} className="text-sm text-muted-foreground">
                        {l.postEmpty}
                      </span>
                    )}
                    <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
                      <Button type="submit" loading={busy} disabled={mayWrite && empty} aria-describedby={empty && mayWrite ? reasonId : undefined}>
                        {l.postButton}
                      </Button>
                    </PermissionGate>
                  </div>
                </div>
                {failure && (
                  <p role="alert" className="text-sm text-danger">
                    {failure}
                  </p>
                )}
              </form>
            )}

            <section aria-labelledby={`${reasonId}-updates`} className="flex flex-col gap-3">
              <h3 id={`${reasonId}-updates`} className="text-sm font-medium">
                {l.updates}
              </h3>
              <Timeline>
                {updates.items.map((u) => (
                  <TimelineItem key={u.id} time={when(u.at)} dateTime={u.at} title={u.state ? l.moved(u.who, l.phases[u.state]) : u.who}>
                    {u.text}
                  </TimelineItem>
                ))}
              </Timeline>
              {onLoadOlder && updates.total > updates.items.length && (
                <LoadMore shown={updates.items.length} total={updates.total} step={updates.items.length || 1} onMore={() => void onLoadOlder()} loading={loadingOlder} locale={locale} />
              )}
            </section>
          </div>

          <aside aria-label={l.facts} className="flex flex-col gap-4">
            <DescriptionList
              columns={1}
              items={[
                { label: l.owner, value: incident.owner ?? l.nobody },
                { label: l.started, value: l.startedValue(when(incident.startedAt), age) },
                ...(incident.site ? [{ label: l.site, value: incident.site }] : []),
                ...(incident.robots ? [{ label: l.robots, value: incident.robots }] : []),
                ...(incident.fromAlarm ? [{ label: l.fromAlarm, value: incident.fromAlarm }] : []),
              ]}
            />
            {incident.note && <p className="text-sm text-muted-foreground">{incident.note}</p>}
          </aside>
        </div>
      )}
    </DataState>
  )
}

const T = Date.parse("2026-11-17T13:46:00Z")
const at = (min: number) => new Date(T + min * 60_000).toISOString()

export const sampleIncident: IncidentRecord = {
  id: "IN-2041",
  title: "Door C3 blocks the loading bay route",
  severity: 2,
  state: "investigating",
  owner: "Kai Chen",
  startedAt: at(0),
  site: "Taoyuan plant, loading bay",
  robots: "Patrol dog 9E37 (waiting at checkpoint 2)",
  fromAlarm: "Stopped: door C3 closed",
  note: "Other robots keep their routes. The loading bay sweep resumes when the door opens.",
}

export const sampleIncidentUpdates: IncidentUpdate[] = [
  { id: "u3", at: at(12), who: "Kai Chen", text: "Facilities say the door controller lost power. Electrician on the way, about 30 min.", state: "investigating" },
  { id: "u2", at: at(6), who: "Kai Chen", text: "Taking this. 9E37 is safe at checkpoint 2, waiting." },
  { id: "u1", at: at(1), who: "System", text: "Declared from alarm: Patrol dog 9E37 stopped at door C3.", state: "declared" },
]

/**
 * One incident: its state as steps, the facts, and updates newest first; posting an update can move it on. This is
 * IncidentDetailContent on sample data in a sample shell.
 */
export function IncidentDetail() {
  const [incident, setIncident] = React.useState(sampleIncident)
  const [updates, setUpdates] = React.useState(sampleIncidentUpdates)
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#incidents"
      title={incident.id}
      user={sampleUser}
      actions={
        <Button size="sm" variant="secondary">
          Open map
        </Button>
      }
    >
      <IncidentDetailContent
        incident={incident}
        updates={{ items: updates, total: updates.length }}
        now={T + 38 * 60_000}
        timeZone="Asia/Taipei"
        onPost={async ({ text, state }) => {
          const moved = state !== incident.state ? state : undefined
          setUpdates((u) => [{ id: `u${u.length + 1}`, at: new Date(T + 38 * 60_000).toISOString(), who: sampleUser.name, text, state: moved }, ...u])
          setIncident((i) => ({ ...i, state }))
        }}
      />
    </AppShell>
  )
}
