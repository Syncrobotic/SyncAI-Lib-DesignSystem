// @syncrobotic/rollout-plan v0.73.0 · update: npx shadcn add @syncrobotic/rollout-plan --overwrite
"use client"

import * as React from "react"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Checkbox } from "@/registry/syncrobotic/ui/checkbox"
import { ChoiceField, FieldSet } from "@/registry/syncrobotic/ui/choice-field"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { Field } from "@/registry/syncrobotic/ui/field"
import { NumberField } from "@/registry/syncrobotic/ui/number-field"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncrobotic/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncrobotic/ui/table"

// Planning a rollout: version, stages with share and watch time, update window and safety, with what will happen said
// in plain words before it starts.

export type RolloutStage = { name: string; share: number; wait: number }

export type RolloutPlanValue = {
  version: string
  stages: RolloutStage[]
  /** The update window's value, from `windows`. */
  window: string
  autoPause: boolean
  rollback: boolean
}

export type RolloutPlanLabels = {
  firmware: string
  window: string
  windowHint: string
  stages: string
  stage: string
  share: string
  shareThenWatch: string
  robots: string
  watch: string
  robotsIn: (n: string) => string
  shareName: (stage: string) => string
  watchName: (stage: string) => string
  /** Each stage must reach more than the one before. */
  growing: string
  safety: string
  autoPause: string
  autoPauseBody: string
  rollback: string
  rollbackBody: string
  /** What will happen, in plain words, before it starts. */
  summary: (plan: { version: string; robots: string[]; hours: string; window: string; autoPause: boolean }) => string
  start: string
  draft: string
  denied: string
  failed: string
  errors: Record<string, string>
  data?: Partial<DataStateLabels>
}

export const defaultRolloutPlanLabels: RolloutPlanLabels = {
  firmware: "Firmware",
  window: "Update window",
  windowHint: "Robots update only while docked and idle.",
  stages: "Stages",
  stage: "Stage",
  share: "Share of fleet",
  shareThenWatch: "Share, then watch",
  robots: "Robots",
  watch: "Watch before next",
  robotsIn: (n) => `${n} robots`,
  shareName: (stage) => `${stage} share of fleet, percent`,
  watchName: (stage) => `${stage} watch time, hours`,
  growing: "Each stage must reach more of the fleet than the one before it.",
  safety: "Safety",
  autoPause: "Pause on its own when a gate fails",
  autoPauseBody:
    "More than 2 failed updates in a stage, a robot stopping within 30 min, or mission success under 95 %.",
  rollback: "Roll failed robots back to their last version",
  rollbackBody: "Otherwise they stay on their current version and keep working.",
  summary: ({ version, robots: [first = "0", ...later], hours, window, autoPause }) =>
    `${version} goes to ${first} robots first${later.length ? `, then ${later.join(", then ")}` : ""}. At least ${hours} hours from start to the whole fleet, ${window.toLowerCase()}. ${autoPause ? "It pauses itself if a gate fails." : "It does not pause on its own: watch it."}`,
  start: "Start rollout",
  draft: "Save as draft",
  denied: "You need the rollouts:write permission. A project admin can grant it.",
  failed: "That did not work. Nothing was started; try again.",
  errors: {},
}

export type RolloutPlanContentProps = {
  value: RolloutPlanValue
  onValueChange: (value: RolloutPlanValue) => void
  /** The versions to choose from, newest first; a version's `notes` show under the field. */
  versions: readonly { value: string; label?: string; notes?: string }[]
  /** The update windows to choose from. */
  windows: readonly { value: string; label: string }[]
  /** The fleet's size, from the server: each stage's robot count is its share of it. */
  fleetSize: number
  /** Starts the rollout; run it through your step-up if your API asks. */
  onStart?: (value: RolloutPlanValue) => Promise<void>
  onSaveDraft?: (value: RolloutPlanValue) => Promise<void>
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { write?: string }
  locale?: string
  labels?: Partial<RolloutPlanLabels>
}

/**
 * Planning a rollout as your data draws it: the plan as a controlled value, the versions, windows and fleet size from
 * the server, what will happen said in plain words, and start or save as promises.
 */
export function RolloutPlanContent({
  value,
  onValueChange,
  versions,
  windows,
  fleetSize,
  onStart,
  onSaveDraft,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  locale,
  labels,
}: RolloutPlanContentProps) {
  const l = { ...defaultRolloutPlanLabels, ...labels }
  const mayWrite = can ? can(permissions?.write ?? "rollouts:write") : true
  const [busy, setBusy] = React.useState<"start" | "draft" | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const id = React.useId()
  const { stages } = value
  const robots = (s: RolloutStage) => Math.max(1, Math.round((s.share / 100) * fleetSize))
  const n = (v: number) => formatCount(v, { locale })
  const hours = stages.reduce((h, s) => h + s.wait, 0)
  // Each stage must reach more of the fleet than the one before it; the first has nothing before it to compare with.
  const bad = stages.some((s, i) => {
    const before = stages[i - 1]
    return before !== undefined && s.share <= before.share
  })
  const setStage = (i: number, patch: Partial<RolloutStage>) =>
    onValueChange({ ...value, stages: stages.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
  const run = async (key: "start" | "draft", fn?: (v: RolloutPlanValue) => Promise<void>) => {
    if (!fn) return
    setBusy(key)
    setFailure(null)
    try {
      await fn(value)
    } catch (e) {
      if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
    } finally {
      setBusy(null)
    }
  }
  const watch = (s: RolloutStage, i: number) =>
    i === stages.length - 1 ? (
      <span className="flex justify-center text-muted-foreground">—</span>
    ) : (
      <NumberField
        aria-label={l.watchName(s.name)}
        value={s.wait}
        min={1}
        max={72}
        unit="h"
        className="w-full"
        onValueChange={(v) => setStage(i, { wait: v ?? s.wait })}
      />
    )
  const windowLabel = windows.find((w) => w.value === value.window)?.label ?? value.window

  return (
    <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
      <div data-slot="rollout-plan" className="flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={l.firmware} hint={versions.find((v) => v.value === value.version)?.notes}>
            <Select value={value.version} onValueChange={(v) => onValueChange({ ...value, version: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {versions.map((v) => (
                  <SelectItem key={v.value} value={v.value}>
                    {v.label ?? v.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={l.window} hint={l.windowHint}>
            <Select value={value.window} onValueChange={(v) => onValueChange({ ...value, window: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {windows.map((w) => (
                  <SelectItem key={w.value} value={w.value}>
                    {w.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <section aria-labelledby={`${id}-stages`} className="flex flex-col gap-3">
          <h2 id={`${id}-stages`} className="text-sm font-medium">
            {l.stages}
          </h2>
          {/* Table draws its own edge, scroll and fades; a second frame around it clipped or doubled them. */}
          <Table className="bg-card">
            <TableHeader>
              <TableRow>
                <TableHead>{l.stage}</TableHead>
                <TableHead className="w-40">
                  <span className="sm:hidden">{l.shareThenWatch}</span>
                  <span className="hidden sm:inline">{l.share}</span>
                </TableHead>
                <TableHead className="hidden text-right sm:table-cell">{l.robots}</TableHead>
                <TableHead className="hidden w-40 sm:table-cell">{l.watch}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stages.map((s, i) => (
                <TableRow key={s.name}>
                  <TableCell>
                    <span className="font-medium">{s.name}</span>
                    {/* On a phone the robot count sits under the stage, and the watch time under the share. */}
                    <span className="block text-xs text-muted-foreground tabular-nums sm:hidden">
                      {l.robotsIn(n(robots(s)))}
                    </span>
                  </TableCell>
                  <TableCell className="py-2 sm:py-0">
                    <span className="flex flex-col gap-2">
                      {i === stages.length - 1 ? (
                        <span className="flex justify-center tabular-nums">100 %</span>
                      ) : (
                        <NumberField
                          aria-label={l.shareName(s.name)}
                          value={s.share}
                          min={1}
                          max={99}
                          unit="%"
                          className="w-full"
                          onValueChange={(v) => setStage(i, { share: v ?? s.share })}
                        />
                      )}
                      <span className="sm:hidden">{watch(s, i)}</span>
                    </span>
                  </TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">{n(robots(s))}</TableCell>
                  <TableCell className="hidden sm:table-cell">{watch(s, i)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Reveal open={!!bad} className="-mt-3">
            {bad && (
              <p role="alert" className="pt-3 text-sm text-danger">
                {l.growing}
              </p>
            )}
          </Reveal>
        </section>

        <FieldSet legend={l.safety}>
          <ChoiceField
            label={l.autoPause}
            description={l.autoPauseBody}
            control={
              <Checkbox
                checked={value.autoPause}
                onCheckedChange={(v) => onValueChange({ ...value, autoPause: v === true })}
              />
            }
          />
          <ChoiceField
            label={l.rollback}
            description={l.rollbackBody}
            control={
              <Checkbox
                checked={value.rollback}
                onCheckedChange={(v) => onValueChange({ ...value, rollback: v === true })}
              />
            }
          />
        </FieldSet>

        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <p className="text-sm">
            {l.summary({
              version: value.version,
              robots: stages.map((s) => n(robots(s))),
              hours: n(hours),
              window: windowLabel,
              autoPause: value.autoPause,
            })}
          </p>
          <Reveal open={!!failure} className="-mt-3">
            {failure && (
              <p role="alert" className="pt-3 text-sm text-danger">
                {failure}
              </p>
            )}
          </Reveal>
          <div className="flex gap-2">
            {onStart && (
              <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
                <Button
                  disabled={mayWrite && bad}
                  loading={busy === "start"}
                  onClick={() => void run("start", onStart)}
                >
                  {l.start}
                </Button>
              </PermissionGate>
            )}
            {onSaveDraft && (
              <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
                <Button variant="ghost" loading={busy === "draft"} onClick={() => void run("draft", onSaveDraft)}>
                  {l.draft}
                </Button>
              </PermissionGate>
            )}
          </div>
        </div>
      </div>
    </DataState>
  )
}

export const sampleRolloutPlan: RolloutPlanValue = {
  version: "2.4.1",
  stages: [
    { name: "Canary", share: 4, wait: 24 },
    { name: "Stage 2", share: 10, wait: 12 },
    { name: "Stage 3", share: 50, wait: 12 },
    { name: "All", share: 100, wait: 0 },
  ],
  window: "night",
  autoPause: true,
  rollback: false,
}
