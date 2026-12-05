// @syncrobotic/agent-trace v0.73.0 · update: npx shadcn add @syncrobotic/agent-trace --overwrite
"use client"

import * as React from "react"
import { CircleAlert, RotateCw, Square } from "lucide-react"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatAbsolute } from "@/registry/syncrobotic/lib/relative-time"
import { Alert, AlertDescription, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Code } from "@/registry/syncrobotic/ui/code"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { DescriptionList } from "@/registry/syncrobotic/ui/description-list"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import {
  Trace,
  TraceCode,
  TraceDetail,
  TraceHeader,
  TraceItem,
  type TraceLabels,
  type TraceStatus,
} from "@/registry/syncrobotic/ui/trace"

// One agent run step by step as a waterfall: tools called, inputs and outputs, a warning and what the agent did about
// it.

/** One step of the run. While the run goes on, update `status` and `durationMs` as its events arrive. */
export type AgentTraceStep = {
  id: string
  title: string
  /** The tool it called (`robots.list`), or `model`. */
  tool?: string
  status: TraceStatus
  /** When it started, in ms from the start of the run: draws the waterfall bar. */
  startMs?: number
  durationMs?: number
  /** One line under the title: a result, the reason for a warning. */
  description?: string
  /** What it read, thought or wrote, as it was: `text` as prose, `code` as it came out. */
  details?: { label: string; text?: string; code?: string }[]
  defaultOpen?: boolean
}

export type AgentTraceRun = {
  id: string
  agent: string
  goal: string
  /** What started it, in words: "Daily 17:30". */
  trigger: string
  /** ISO 8601, written in the reader's language and time zone after `trigger`. */
  startedAt?: string
  status: TraceStatus
  durationMs?: number
  steps: AgentTraceStep[]
  /** More facts beside the steps: the result, the tools it may use, the model. */
  facts?: { label: string; value: React.ReactNode }[]
}

export type AgentTraceLabels = {
  steps: string
  facts: string
  run: string
  agent: string
  trigger: string
  startedBy: (trigger: string, time: string) => string
  stop: string
  runAgain: string
  denied: string
  failed: string
  failedBody: string
  errors: Record<string, string>
  dismiss: string
  trace?: Partial<TraceLabels>
  data?: Partial<DataStateLabels>
}

export const defaultAgentTraceLabels: AgentTraceLabels = {
  steps: "Steps",
  facts: "Run facts",
  run: "Run",
  agent: "Agent",
  trigger: "Started by",
  startedBy: (trigger, time) => (time ? `${trigger}, ${time}` : trigger),
  stop: "Stop the run",
  runAgain: "Run again",
  denied: "You need the agents:run permission. A project admin can grant it.",
  failed: "That did not work",
  failedBody: "Nothing was changed. Try again.",
  errors: {},
  dismiss: "Dismiss",
}

export type AgentTraceContentProps = {
  /** The run; omit it while it loads. */
  run?: AgentTraceRun
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  /** Shown while the run is running. Stopping is never behind a permission: it only ends what the agent does. */
  onStop?: () => Promise<void>
  /** Shown once the run has ended, gated by agents:run with the reason. */
  onRunAgain?: () => Promise<void>
  can?: (permission: string) => boolean
  permissions?: { run?: string }
  locale?: string
  timeZone?: string
  labels?: Partial<AgentTraceLabels>
}

/**
 * One agent run step by step as a waterfall: tools called, inputs and outputs, a warning and what the agent did about
 * it. Slow steps stand out; steps open to their input and output as they were. The run never hides a failure behind a
 * final answer. Steps come from your run's events; Stop and Run again are promises.
 */
export function AgentTraceContent({
  run,
  state = "ready",
  error,
  onRetry,
  onStop,
  onRunAgain,
  can,
  permissions,
  locale,
  timeZone,
  labels,
}: AgentTraceContentProps) {
  const l = { ...defaultAgentTraceLabels, ...labels }
  const mayRun = can ? can(permissions?.run ?? "agents:run") : true
  const [busy, setBusy] = React.useState<"stop" | "again" | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)

  const act = async (which: "stop" | "again", action?: () => Promise<void>) => {
    if (!action || busy) return
    setFailure(null)
    setBusy(which)
    try {
      await action()
    } catch (e) {
      if (!isStepUpCancelled(e)) setFailure(errorCodeOf(e) ?? "UNKNOWN")
    } finally {
      setBusy(null)
    }
  }

  const counts: Partial<Record<TraceStatus, number>> = {}
  for (const s of run?.steps ?? []) counts[s.status] = (counts[s.status] ?? 0) + 1
  const running = run?.status === "running" || run?.status === "pending"

  return (
    <div data-slot="agent-trace" className="flex flex-col gap-4">
      <Reveal open={!!failure} className="-mt-4">
        {failure && (
          <div className="pt-4">
            <Alert tone="danger">
              <CircleAlert aria-hidden="true" />
              <AlertTitle>{l.failed}</AlertTitle>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
                <span>{l.errors[failure] ?? l.failedBody}</span>
                <Button variant="ghost" size="sm" onClick={() => setFailure(null)}>
                  {l.dismiss}
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        )}
      </Reveal>
      <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
        {run && (
          <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
            <section
              aria-label={l.steps}
              className="flex min-w-0 flex-col gap-3 rounded-md bg-card p-4 ring-1 ring-border"
            >
              <TraceHeader
                title={run.goal}
                status={run.status}
                duration={run.durationMs}
                counts={counts}
                labels={l.trace}
              />
              <Trace total={run.durationMs} labels={l.trace}>
                {run.steps.map((s) => (
                  <TraceItem
                    key={s.id}
                    status={s.status}
                    title={s.title}
                    meta={s.tool}
                    start={s.startMs}
                    duration={s.durationMs}
                    description={s.description}
                    defaultOpen={s.defaultOpen}
                  >
                    {s.details?.map((d) => (
                      <TraceDetail key={d.label} label={d.label}>
                        {d.code !== undefined ? <TraceCode>{d.code}</TraceCode> : d.text}
                      </TraceDetail>
                    ))}
                  </TraceItem>
                ))}
              </Trace>
            </section>
            <aside aria-label={l.facts} className="flex flex-col gap-4">
              <DescriptionList
                columns={1}
                items={[
                  { label: l.run, value: <Code>{run.id}</Code> },
                  { label: l.agent, value: run.agent },
                  {
                    label: l.trigger,
                    value: l.startedBy(
                      run.trigger,
                      run.startedAt ? formatAbsolute(run.startedAt, { locale, timeZone }) : "",
                    ),
                  },
                  ...(run.facts ?? []),
                ]}
              />
              {running && onStop ? (
                <Button
                  variant="secondary"
                  className="self-start"
                  loading={busy === "stop"}
                  onClick={() => void act("stop", onStop)}
                >
                  <Square aria-hidden="true" />
                  {l.stop}
                </Button>
              ) : !running && onRunAgain ? (
                <PermissionGate allowed={mayRun} mode="disabled" reason={l.denied}>
                  <Button
                    variant="secondary"
                    className="self-start"
                    loading={busy === "again"}
                    onClick={() => void act("again", onRunAgain)}
                  >
                    <RotateCw aria-hidden="true" />
                    {l.runAgain}
                  </Button>
                </PermissionGate>
              ) : null}
            </aside>
          </div>
        )}
      </DataState>
    </div>
  )
}

/** A finished run with a warning the agent handled: the sample the demo and the stories show. */
export const sampleAgentTraceRun: AgentTraceRun = {
  id: "run_8bf3",
  agent: "Route planner",
  goal: "Plan tonight's patrols",
  trigger: "Daily 17:30",
  status: "warning",
  durationMs: 22500,
  steps: [
    { id: "schedule", title: "Read the schedule", tool: "schedule.get", status: "done", startMs: 0, durationMs: 600 },
    {
      id: "robots",
      title: "Read robot states",
      tool: "robots.list",
      status: "done",
      startMs: 600,
      durationMs: 900,
      description: "14 robots, 12 available",
    },
    {
      id: "incidents",
      title: "Read open incidents",
      tool: "incidents.list",
      status: "done",
      startMs: 1500,
      durationMs: 700,
      description: "1 open: door C3",
    },
    {
      id: "think",
      title: "Think: assign routes",
      tool: "model",
      status: "done",
      startMs: 2200,
      durationMs: 9800,
      defaultOpen: true,
      details: [
        {
          label: "Reasoning, summarised",
          text: "9E37 is waiting at door C3, so the loading bay goes to 1715 after its car park round. 7F3A keeps the perimeter. DAA6 stays on the dock: battery health check due.",
        },
      ],
    },
    {
      id: "battery",
      title: "Check battery for each route",
      tool: "robots.forecast",
      status: "warning",
      startMs: 12000,
      durationMs: 4100,
      description: "1715 ends the night at 21 %, under the 25 % reserve",
      details: [
        {
          label: "Output",
          code: `{
"1715": { "route": ["Car park", "Loading bay"], "end_battery": 0.21 },
"7F3A": { "route": ["Perimeter", "Perimeter"], "end_battery": 0.44 }
}`,
        },
      ],
    },
    {
      id: "shorten",
      title: "Shorten the loading bay round",
      tool: "model",
      status: "done",
      startMs: 16100,
      durationMs: 3600,
      description: "Skips bay C after 03:00; ends at 31 %",
    },
    { id: "draft", title: "Write the plan", tool: "schedule.draft", status: "done", startMs: 19700, durationMs: 1800 },
    { id: "ask", title: "Ask for approval", tool: "approvals.create", status: "done", startMs: 21500, durationMs: 600 },
    { id: "approved", title: "Approved by Kai Chen", status: "done", startMs: 22100, durationMs: 400 },
  ],
  facts: [
    { label: "Result", value: "Plan for 3 robots, approved" },
    { label: "Tools it may use", value: "Read robots, schedule and incidents; draft a schedule" },
    { label: "Model", value: "Large, 18,420 tokens" },
  ],
}
