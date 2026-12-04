// @syncrobotic/maintenance-work-order v0.64.0 · update: npx shadcn add @syncrobotic/maintenance-work-order --overwrite
"use client"

import * as React from "react"
import { Wrench } from "lucide-react"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import { formatAbsolute, type DateInput } from "@/registry/syncrobotic/lib/relative-time"
import { InlineStatus, StatusEyebrow } from "@/registry/syncrobotic/shell/status-eyebrow"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Checkbox } from "@/registry/syncrobotic/ui/checkbox"
import { ChoiceField, FieldSet } from "@/registry/syncrobotic/ui/choice-field"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { DescriptionList } from "@/registry/syncrobotic/ui/description-list"
import { Field } from "@/registry/syncrobotic/ui/field"
import {
  FreshnessStamp,
  type FreshnessStampLabels,
  type FreshnessThresholds,
} from "@/registry/syncrobotic/ui/freshness-stamp"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { ResponsiveTable } from "@/registry/syncrobotic/ui/responsive-table"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { Textarea } from "@/registry/syncrobotic/ui/textarea"

// A work order at the bench: steps as a checklist, parts used, notes, and sign-off that says why it is not ready yet.

export type WorkOrderStep = { id: string; text: string; done: boolean }
export type WorkOrderPart = { part: string; code: string; qty: number }

export type WorkOrder = {
  id: string
  /** The service and the robot: "Leg joints and bearings, Patrol dog 9E37". */
  title: string
  robot: string
  steps: WorkOrderStep[]
  parts: WorkOrderPart[]
  notes?: string
  /** ISO 8601. */
  openedAt: string
  /** Who or what opened it: "the service plan". */
  openedBy?: string
  assignee?: string
  /** Hours run against the interval, as the robot last reported them. */
  hours?: number
  every?: number
  /** When the robot last reported its hours. */
  reportedAt?: DateInput | null
  bench?: string
  /** Set once signed off: who did. */
  signedOffBy?: string | null
}

export type MaintenanceWorkOrderLabels = {
  outOfService: string
  backInService: string
  steps: string
  /** "3 of 5 done" */
  stepsDone: (done: number, total: number) => string
  parts: string
  columns: { part: string; code: string; qty: string }
  notes: string
  notesHint: string
  signOff: string
  left: (n: number) => string
  ready: string
  signedOff: (who: string, robot: string) => string
  facts: string
  opened: string
  openedValue: (at: string, by?: string) => string
  assignee: string
  hours: string
  hoursOf: (hours: string, every: string) => string
  overdueBy: (hours: string) => string
  bench: string
  denied: string
  failed: string
  errors: Record<string, string>
  freshness?: Partial<FreshnessStampLabels>
  data?: Partial<DataStateLabels>
}

export const defaultMaintenanceWorkOrderLabels: MaintenanceWorkOrderLabels = {
  outOfService: "Out of service for maintenance",
  backInService: "Back in service",
  steps: "Steps",
  stepsDone: (done, total) => `${done} of ${total} done`,
  parts: "Parts used",
  columns: { part: "Part", code: "Code", qty: "Quantity" },
  notes: "Notes",
  notesHint: "What you found, for the next person.",
  signOff: "Sign off and return to service",
  left: (n) => `${n} ${n === 1 ? "step" : "steps"} left before sign-off.`,
  ready: "Ready to sign off.",
  signedOff: (who, robot) => `Signed off by ${who}. ${robot} can take missions again.`,
  facts: "Work order facts",
  opened: "Opened",
  openedValue: (at, by) => (by ? `${at}, by ${by}` : at),
  assignee: "Assigned to",
  hours: "Hours run",
  hoursOf: (hours, every) => `${hours} of ${every} h`,
  overdueBy: (hours) => `Overdue by ${hours} h`,
  bench: "Bench",
  denied: "You need the maintenance:write permission. A project admin can grant it.",
  failed: "That was not saved. Nothing was changed; try again.",
  errors: {},
}

export type MaintenanceWorkOrderContentProps = {
  order?: WorkOrder | null
  /** Ticks or clears a step; the block shows it at once and puts it back if the promise rejects. */
  onStepChange?: (step: WorkOrderStep, done: boolean) => Promise<void>
  /** The notes as typed; save them on your side (on blur, or debounced). */
  onNotesChange?: (notes: string) => void
  /** Signs it off and returns the robot to service; run it through your step-up if your API asks. */
  onSignOff?: () => Promise<void>
  /** The server's liveness, for the FreshnessStamp beside the hours. */
  thresholds?: FreshnessThresholds
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { write?: string }
  locale?: string
  timeZone?: string
  labels?: Partial<MaintenanceWorkOrderLabels>
}

/**
 * A work order as your data draws it: steps as a checklist, parts, notes, and sign-off that stays disabled with the
 * reason until every step is done. Every change is a callback; a viewer without the write permission reads it.
 */
export function MaintenanceWorkOrderContent({
  order,
  onStepChange,
  onNotesChange,
  onSignOff,
  thresholds,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  locale,
  timeZone,
  labels,
}: MaintenanceWorkOrderContentProps) {
  const l = { ...defaultMaintenanceWorkOrderLabels, ...labels }
  const mayWrite = can ? can(permissions?.write ?? "maintenance:write") : true
  // A tick shows at once; the server's answer replaces it, and a failure puts it back.
  const [pending, setPending] = React.useState<Record<string, boolean>>({})
  const [busy, setBusy] = React.useState(false)
  const [failure, setFailure] = React.useState<string | null>(null)
  const id = React.useId()
  const n = (v: number) => formatCount(v, { locale })

  const fail = (e: unknown) => {
    if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
  }
  const tick = async (step: WorkOrderStep, done: boolean) => {
    if (!onStepChange) return
    setFailure(null)
    setPending((p) => ({ ...p, [step.id]: done }))
    try {
      await onStepChange(step, done)
    } catch (e) {
      fail(e)
    } finally {
      setPending((p) => {
        const rest = { ...p }
        delete rest[step.id]
        return rest
      })
    }
  }
  const signOff = async () => {
    if (!onSignOff) return
    setBusy(true)
    setFailure(null)
    try {
      await onSignOff()
    } catch (e) {
      fail(e)
    } finally {
      setBusy(false)
    }
  }

  const steps = order?.steps.map((s) => ({ ...s, done: pending[s.id] ?? s.done })) ?? []
  const left = steps.filter((s) => !s.done).length
  const signed = !!order?.signedOffBy
  const over = order?.hours !== undefined && order.every !== undefined ? order.hours - order.every : undefined

  return (
    <DataState state={state === "ready" && !order ? "loading" : state} error={error} onRetry={onRetry} labels={l.data}>
      {order && (
        <div data-slot="maintenance-work-order" className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-1">
              <StatusEyebrow status={signed ? "normal" : "offline"}>
                {signed ? l.backInService : l.outOfService}
              </StatusEyebrow>
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Wrench aria-hidden="true" className="size-5" />
                {order.title}
              </h2>
            </div>

            {/* Without the write permission: one line says so, and the checklist is read as it stands. */}
            <PermissionGate allowed={mayWrite} mode="read-only" reason={l.denied}>
              <div className="rounded-md bg-card p-4 ring-1 ring-border">
                <FieldSet legend={l.steps} hint={l.stepsDone(steps.length - left, steps.length)}>
                  {steps.map((step, i) => (
                    <ChoiceField
                      key={step.id}
                      className="border-b border-border last:border-b-0"
                      label={
                        <span
                          className={step.done ? "text-muted-foreground line-through" : undefined}
                        >{`${i + 1}. ${step.text}`}</span>
                      }
                      control={
                        <Checkbox
                          checked={step.done}
                          disabled={signed || !mayWrite || !onStepChange || step.id in pending}
                          onCheckedChange={(v) => void tick(step, v === true)}
                        />
                      }
                    />
                  ))}
                </FieldSet>
              </div>
            </PermissionGate>

            <section aria-labelledby={`${id}-parts`} className="flex flex-col gap-3">
              <h3 id={`${id}-parts`} className="text-sm font-medium">
                {l.parts}
              </h3>
              {/* The part is the row's title, its code the line under it on a phone, the quantity at the row's end. */}
              <ResponsiveTable
                label={l.parts}
                rows={order.parts}
                rowKey={(p) => p.code}
                columns={[
                  { id: "part", header: l.columns.part, cell: (p) => p.part },
                  {
                    id: "code",
                    header: l.columns.code,
                    cell: (p) => <span className="font-mono text-xs">{p.code}</span>,
                  },
                  {
                    id: "qty",
                    header: l.columns.qty,
                    cell: (p) => n(p.qty),
                    align: "end",
                    phone: "trailing",
                    className: "tabular-nums",
                  },
                ]}
              />
            </section>

            <Field label={l.notes} hint={l.notesHint}>
              <Textarea
                rows={3}
                defaultValue={order.notes}
                readOnly={signed || !mayWrite || !onNotesChange}
                onChange={(e) => onNotesChange?.(e.target.value)}
              />
            </Field>

            <div className="flex flex-col gap-2 border-t border-border pt-4">
              <div className="flex flex-wrap items-center gap-3">
                {onSignOff && !signed && (
                  <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
                    <Button disabled={mayWrite && left > 0} loading={busy} onClick={() => void signOff()}>
                      {l.signOff}
                    </Button>
                  </PermissionGate>
                )}
                <span role="status" className="text-sm text-muted-foreground">
                  {signed ? l.signedOff(order.signedOffBy!, order.robot) : left > 0 ? l.left(left) : l.ready}
                </span>
              </div>
              <Reveal open={!!failure} className="-mt-2">
                {failure && (
                  <p role="alert" className="pt-2 text-sm text-danger">
                    {failure}
                  </p>
                )}
              </Reveal>
            </div>
          </div>

          <aside aria-label={l.facts}>
            <DescriptionList
              columns={1}
              items={[
                {
                  label: l.opened,
                  value: l.openedValue(formatAbsolute(order.openedAt, { locale, timeZone }), order.openedBy),
                },
                ...(order.assignee ? [{ label: l.assignee, value: order.assignee }] : []),
                ...(order.hours !== undefined && order.every !== undefined
                  ? [
                      {
                        label: l.hours,
                        // Past its threshold: the warning shape and the word, the number in ink.
                        value: (
                          <span className="flex flex-col gap-1">
                            <span className="flex flex-wrap items-center gap-x-2">
                              {l.hoursOf(n(order.hours), n(order.every))}
                              {over !== undefined && over > 0 && (
                                <InlineStatus status="warning">{l.overdueBy(n(over))}</InlineStatus>
                              )}
                            </span>
                            {thresholds && (
                              <FreshnessStamp
                                lastAt={order.reportedAt}
                                thresholds={thresholds}
                                locale={locale}
                                timeZone={timeZone}
                                hideWhenLive
                                labels={l.freshness}
                              />
                            )}
                          </span>
                        ),
                      },
                    ]
                  : []),
                ...(order.bench ? [{ label: l.bench, value: order.bench }] : []),
              ]}
            />
          </aside>
        </div>
      )}
    </DataState>
  )
}

export const sampleWorkOrder: WorkOrder = {
  id: "WO-0318",
  title: "Leg joints and bearings, Patrol dog 9E37",
  robot: "9E37",
  steps: [
    { id: "s1", text: "Power off and lock the robot at the bench", done: true },
    { id: "s2", text: "Inspect all four knee bearings for play", done: true },
    { id: "s3", text: "Replace bearings that move more than 0.2 mm", done: true },
    { id: "s4", text: "Grease hip and knee joints (2 g each)", done: false },
    { id: "s5", text: "Run the gait test: 20 m straight, 2 turns", done: false },
  ],
  parts: [
    { part: "Knee bearing 6801-2RS", code: "BR-6801", qty: 2 },
    { part: "Joint grease, 50 g", code: "GR-050", qty: 1 },
  ],
  notes: "Front-left bearing had 0.4 mm play, replaced. Front-right replaced as a pair.",
  openedAt: "2026-11-27T00:10:00Z",
  openedBy: "the service plan",
  assignee: "Mei Lin",
  hours: 212,
  every: 200,
  bench: "Taoyuan plant, workshop 1",
}
