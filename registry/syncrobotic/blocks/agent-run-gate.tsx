// @syncrobotic/agent-run-gate v0.85.0 · update: npx shadcn add @syncrobotic/agent-run-gate --overwrite
"use client"

import * as React from "react"
import { CircleAlert, Sparkles } from "lucide-react"
import { useNow } from "@/registry/syncrobotic/hooks/use-now"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import { formatAbsolute, formatDuration, toTime } from "@/registry/syncrobotic/lib/relative-time"
import { InlineStatus, StatusEyebrow } from "@/registry/syncrobotic/shell/status-eyebrow"
import { StatusGlyph, type Status } from "@/registry/syncrobotic/shell/status-glyph"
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
import { Field } from "@/registry/syncrobotic/ui/field"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { AnimatedHeight } from "@/registry/syncrobotic/ui/reveal"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncrobotic/ui/table"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"
import { Textarea } from "@/registry/syncrobotic/ui/textarea"
import { Trace, TraceItem, type TraceStatus } from "@/registry/syncrobotic/ui/trace"

// An agent run that stops before a step that would move robots and shows the change, why and when it expires, for a
// person to Approve, Revise or Deny; AgentRunGateContent drops the frame.

/*
  An agent run that stops before a step that would move robots and waits for a person: what it will change, why, and
  when it expires. Approve continues; Revise sends it back with a reason; Deny skips that step and the steps that depend
  on it. Every status comes from your run: `onDecide` resolves once the server took the decision, and the run you pass
  back carries it (the gate's `decision`, the steps' new statuses).
*/

/** One robot the held step would change: what it does now and what it will do after. */
export type AgentRunRobotChange = { robot: string; now: string; after: string }

export type AgentRunDecision = { stepId: string; decision: "approve" | "revise" | "deny"; reason?: string }

/** A gate on a step: it waits for a person before it runs. */
export type AgentRunApproval = {
  /** What the change is, in words: "Reroute around door C3". */
  title: string
  /** Robot by robot, what changes. */
  changes: AgentRunRobotChange[]
  /** Why the agent wants it, one reason a line. */
  why: string[]
  /** The facts it decided on, with their values. */
  facts: { label: string; value: React.ReactNode }[]
  /** ISO 8601: past it, nothing applies itself. A clock time as written ("22:23") works with `expiresInMin`. */
  expiresAt: string
  /** Minutes left, when you count them yourself; wins over the clock. 0 or less is expired. */
  expiresInMin?: number
  /** The decision taken at this gate, as the server recorded it. */
  decision?: Omit<AgentRunDecision, "stepId">
}

export type AgentRunStep = {
  id: string
  title: string
  /** The tool it calls (`missions.dispatch`), or `model`. */
  tool?: string
  status: TraceStatus
  /** One line under the title before it runs or while it does. */
  description?: string
  /** One line under the title once it is done. */
  result?: string
  durationMs?: number
  /** Steps that must have run for this one to make sense. Deny skips a held step and every step that depends on it. */
  dependsOn?: string[]
  /** A step that moves robots waits for a person: a gate. */
  approval?: AgentRunApproval
}

export type AgentRun = {
  id: string
  agent: string
  goal: string
  /** What started it: "Incident IN-2041, 21:58". */
  trigger: string
  /** What the agent may do, in words, beside the steps. */
  tools?: string
  steps: AgentRunStep[]
}

export type AgentRunGateLabels = {
  state: { waiting: string; sentBack: string; expired: string; running: string; done: (skipped: number) => string }
  startedBy: (agent: string, trigger: string) => string
  steps: string
  progress: (done: number, total: number, skipped: number) => string
  facts: string
  run: string
  agent: string
  trigger: string
  tools: string
  /** The line under a gate: when it expires ("22:23") and how long is left ("25 min"). */
  gateWaiting: (at: string, left: string) => string
  gateLater: string
  gateExpired: (at: string) => string
  gateSentBack: string
  skippedDenied: (reason: string) => string
  skippedDepends: (title: string) => string
  changes: string
  changesTable: (title: string) => string
  columns: { robot: string; now: string; after: string }
  why: string
  factsUsed: string
  sentBack: (reason: string) => string
  /** Before the decision: what Deny holds back. */
  nothingMoves: (held: number) => string
  approve: string
  revise: string
  deny: string
  reviseForm: string
  denyForm: string
  reviseLabel: string
  denyLabel: string
  denyHint: (held: number) => string
  reviseRequired: string
  denyRequired: string
  sendBack: string
  cancel: string
  outcomeExpired: (at: string) => string
  outcomeDenied: (reason: string) => string
  /** After Approve: `result` once the step is done, undefined while it runs. */
  outcomeApproved: (result?: string) => string
  denied: string
  failed: string
  failedBody: string
  errors: Record<string, string>
  dismiss: string
  data?: Partial<DataStateLabels>
}

const steps = (n: number) => `${formatCount(n)} ${n === 1 ? "step" : "steps"}`

export const defaultAgentRunGateLabels: AgentRunGateLabels = {
  state: {
    waiting: "Waiting for your approval",
    sentBack: "Sent back to the agent",
    expired: "Approval expired",
    running: "Running",
    done: (skipped) => (skipped ? `Done, ${formatCount(skipped)} skipped` : "Done"),
  },
  startedBy: (agent, trigger) => `${agent}, started by ${trigger}`,
  steps: "Steps",
  progress: (done, total, skipped) =>
    `${formatCount(done)} of ${formatCount(total)} steps done${skipped ? `, ${formatCount(skipped)} skipped` : ""}`,
  facts: "Run facts",
  run: "Run",
  agent: "Agent",
  trigger: "Started by",
  tools: "Tools it may use",
  gateWaiting: (at, left) =>
    left ? `Needs your approval · expires ${at}, in ${left}` : `Needs your approval · expires ${at}`,
  gateLater: "Moves robots: waits for a person's approval",
  gateExpired: (at) => `Expired at ${at}: nothing changed`,
  gateSentBack: "Sent back for changes",
  skippedDenied: (reason) => `Skipped: you denied it. ${reason}`,
  skippedDepends: (title) => `Skipped: it depends on “${title}”, which you denied`,
  changes: "What changes",
  changesTable: (title) => `What changes, ${title}`,
  columns: { robot: "Robot", now: "Now", after: "After" },
  why: "Why",
  factsUsed: "Facts it used",
  sentBack: (reason) =>
    `You sent it back: ${reason} The agent has not proposed again yet; you can still approve or deny this one.`,
  nothingMoves: (held) =>
    `Nothing moves until you approve. ${held > 0 ? `Deny skips this step and the ${steps(held)} that depend on it.` : "Deny skips this step."}`,
  approve: "Approve and send to robots",
  revise: "Revise",
  deny: "Deny",
  reviseForm: "Send back for changes",
  denyForm: "Deny this step",
  reviseLabel: "What should change?",
  denyLabel: "Why deny it?",
  denyHint: (held) =>
    `Skips this step and ${held > 0 ? `the ${formatCount(held)} that depend on it` : "nothing else"}. No robot moves.`,
  reviseRequired: "Say what to change, so the agent can propose again.",
  denyRequired: "Say why, so the agent and the next person know.",
  sendBack: "Send back",
  cancel: "Cancel",
  outcomeExpired: (at) => `Expired at ${at}. Nothing changed; the agent can propose again.`,
  outcomeDenied: (reason) => `You denied it: ${reason} No robot moved.`,
  outcomeApproved: (result) => `Approved by you. ${result ?? "Sending to the robots."}`,
  denied: "You need the agents:approve permission. A project admin can grant it.",
  failed: "That did not work",
  failedBody: "Nothing was changed. Try again.",
  errors: {},
  dismiss: "Dismiss",
}

/** The step and every step that depends on it, however far down. */
export function agentRunDependents(steps: AgentRunStep[], id: string): Set<string> {
  const out = new Set([id])
  let grew = true
  while (grew) {
    grew = false
    for (const s of steps)
      if (!out.has(s.id) && s.dependsOn?.some((d) => out.has(d))) {
        out.add(s.id)
        grew = true
      }
  }
  return out
}

/** A gate's expiry: its clock time as the reader reads it, the time left in words, and whether it has passed. */
function expiryOf(a: AgentRunApproval, now: number | null, locale?: string, timeZone?: string) {
  const t = toTime(a.expiresAt)
  const at = t === null ? a.expiresAt : formatAbsolute(t, { locale, timeZone, precision: "time" })
  const leftMs = a.expiresInMin !== undefined ? a.expiresInMin * 60_000 : t !== null && now !== null ? t - now : null
  return {
    at,
    left: leftMs === null || leftMs <= 0 ? "" : formatDuration(leftMs, { locale }),
    expired: leftMs !== null && leftMs <= 0,
  }
}

export type AgentRunGateContentProps = {
  /** The run: its steps in order, each gate on the step it holds. Omit it while it loads. */
  run?: AgentRun
  /** A person decided at a gate. Run it through your step-up; resolve once the server took it. */
  onDecide?: (decision: AgentRunDecision) => Promise<void> | void
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { approve?: string }
  /** ms since the epoch, for the expiry; the clock when omitted. */
  now?: number
  locale?: string
  timeZone?: string
  /** The level of the run's title: 2 under a page's title, 3 in a sheet or a section. The gate's sections are one below. */
  headingLevel?: 2 | 3
  labels?: Partial<AgentRunGateLabels>
  className?: string
}

/**
 * The run without a frame, from your run's events: its state and goal, the steps as a Trace with the gate under the step
 * it holds, and the facts about the run beside them from 1024 px. Approve, Revise and Deny are one promise, gated by
 * agents:approve with the reason.
 */
export function AgentRunGateContent({
  run,
  onDecide,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  now: nowProp,
  locale,
  timeZone,
  headingLevel = 2,
  labels,
  className,
}: AgentRunGateContentProps) {
  const l = { ...defaultAgentRunGateLabels, ...labels, state: { ...defaultAgentRunGateLabels.state, ...labels?.state } }
  const mayApprove = can ? can(permissions?.approve ?? "agents:approve") : true
  const clock = useNow(nowProp === undefined ? 30_000 : null)
  const now = nowProp ?? clock
  const all = run?.steps ?? []

  const count = (s: TraceStatus) => all.filter((x) => x.status === s).length
  const gate = all.find(
    (s) =>
      s.approval &&
      s.status === "pending" &&
      s.approval.decision?.decision !== "approve" &&
      s.approval.decision?.decision !== "deny",
  )
  const gateExpiry = gate?.approval ? expiryOf(gate.approval, now, locale, timeZone) : undefined
  const waiting = gate && !gateExpiry?.expired
  const finished = !all.some((s) => s.status === "pending" || s.status === "running")
  const skipped = count("skipped")
  const [status, word]: [Status, string] = waiting
    ? gate.approval?.decision?.decision === "revise"
      ? ["offline", l.state.sentBack]
      : ["warning", l.state.waiting]
    : gate
      ? ["offline", l.state.expired]
      : finished
        ? ["normal", l.state.done(skipped)]
        : ["active", l.state.running]

  // Why a step was skipped: the gate a person denied that it is, or depends on.
  const denials = all
    .filter((s) => s.approval?.decision?.decision === "deny")
    .map((s) => ({ step: s, held: agentRunDependents(all, s.id) }))
  const describe = (s: AgentRunStep): React.ReactNode => {
    if (s.status === "skipped") {
      const by = denials.find((d) => d.held.has(s.id))
      if (!by) return s.description
      return by.step.id === s.id
        ? l.skippedDenied(by.step.approval?.decision?.reason ?? "")
        : l.skippedDepends(by.step.title)
    }
    if (s.status === "done") return s.result ?? s.description
    if (s.status === "pending" && s.approval) {
      const e = expiryOf(s.approval, now, locale, timeZone)
      if (e.expired)
        return (
          <InlineStatus status="offline" className="text-xs">
            {l.gateExpired(e.at)}
          </InlineStatus>
        )
      if (s.approval.decision?.decision === "revise")
        return (
          <InlineStatus status="offline" className="text-xs">
            {l.gateSentBack}
          </InlineStatus>
        )
      // The gate the run waits at, and gates further down: a person approves each before it runs.
      return s === gate ? (
        <InlineStatus status="warning" className="text-xs">
          {l.gateWaiting(e.at, e.left)}
        </InlineStatus>
      ) : (
        l.gateLater
      )
    }
    return s.description
  }

  const Title = `h${headingLevel}` as "h2" | "h3"
  const sub = headingLevel === 2 ? "h3" : "h4"

  return (
    <div data-slot="agent-run-gate" className={className}>
      <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
        {run && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-col gap-1">
                <StatusEyebrow status={status}>{word}</StatusEyebrow>
                <Title className="text-base font-bold text-pretty">{run.goal}</Title>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Sparkles aria-hidden="true" className="size-4 shrink-0" />
                  <span>{l.startedBy(run.agent, run.trigger)}</span>
                </p>
              </div>
              <section
                aria-label={l.steps}
                className="flex min-w-0 flex-col gap-3 rounded-md bg-card p-4 ring-1 ring-border"
              >
                <p className="text-xs text-muted-foreground tabular-nums">
                  {l.progress(count("done"), all.length, skipped)}
                </p>
                <Trace>
                  {all.map((s) => {
                    const isGate = s === gate
                    return (
                      <TraceItem
                        key={s.id}
                        data-gate={s.approval ? (isGate ? "open" : "closed") : undefined}
                        status={s.status}
                        title={s.title}
                        meta={s.tool}
                        duration={s.status === "done" ? s.durationMs : undefined}
                        description={describe(s)}
                        defaultOpen={isGate || undefined}
                      >
                        {s.approval ? (
                          <GatePanel
                            step={s}
                            approval={s.approval}
                            expiry={expiryOf(s.approval, now, locale, timeZone)}
                            heading={sub}
                            held={agentRunDependents(all, s.id).size - 1}
                            allowed={mayApprove}
                            labels={l}
                            onDecide={
                              onDecide ? (decision, reason) => onDecide({ stepId: s.id, decision, reason }) : undefined
                            }
                          />
                        ) : undefined}
                      </TraceItem>
                    )
                  })}
                </Trace>
              </section>
            </div>
            <aside aria-label={l.facts}>
              <DescriptionList
                columns={1}
                items={[
                  { label: l.run, value: <Code>{run.id}</Code> },
                  { label: l.agent, value: run.agent },
                  { label: l.trigger, value: run.trigger },
                  ...(run.tools ? [{ label: l.tools, value: run.tools }] : []),
                ]}
              />
            </aside>
          </div>
        )}
      </DataState>
    </div>
  )
}

/**
 * Robot, now and after: three columns from 640 px; on a phone now and after stack under the robot in full, so the
 * approver reads both before deciding (a list row would cut them to one line).
 */
function ChangesTable({
  label,
  changes,
  columns,
}: {
  label: string
  changes: AgentRunRobotChange[]
  columns: AgentRunGateLabels["columns"]
}) {
  return (
    <Table bare aria-label={label}>
      <TableHeader>
        <TableRow>
          <TableHead>{columns.robot}</TableHead>
          <TableHead className="hidden sm:table-cell">{columns.now}</TableHead>
          <TableHead className="hidden sm:table-cell">{columns.after}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {changes.map((c) => (
          <TableRow key={c.robot}>
            <TableCell className="py-3 align-top whitespace-normal sm:align-middle">
              <span className="font-medium sm:whitespace-nowrap">{c.robot}</span>
              <dl className="mt-2 flex flex-col gap-1 sm:hidden">
                <dt className="text-xs text-muted-foreground">{columns.now}</dt>
                <dd className="text-muted-foreground">{c.now}</dd>
                <dt className="mt-1 text-xs text-muted-foreground">{columns.after}</dt>
                <dd>{c.after}</dd>
              </dl>
            </TableCell>
            <TableCell className="hidden whitespace-normal text-muted-foreground sm:table-cell">{c.now}</TableCell>
            <TableCell className="hidden whitespace-normal sm:table-cell">{c.after}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

type Decision = AgentRunDecision["decision"]

/** The gate under the step it holds: the change robot by robot, why, the facts, and the decision. */
function GatePanel({
  step,
  approval: a,
  expiry,
  heading,
  held,
  allowed,
  labels: l,
  onDecide,
}: {
  step: AgentRunStep
  approval: AgentRunApproval
  expiry: { at: string; expired: boolean }
  heading: "h3" | "h4"
  /** How many steps depend on this one, and so are skipped if it is denied. */
  held: number
  allowed: boolean
  labels: AgentRunGateLabels
  onDecide?: (decision: Decision, reason?: string) => Promise<void> | void
}) {
  const id = React.useId()
  const [mode, setMode] = React.useState<"choose" | "revise" | "deny">("choose")
  const [reason, setReason] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [busy, setBusy] = React.useState<Decision | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const outcome = React.useRef<HTMLParagraphElement>(null)
  const opener = React.useRef<HTMLButtonElement | null>(null)
  const decided = a.decision
  // Revise sends it back and the run keeps waiting: the person can still approve or deny what is there.
  const open = !expiry.expired && step.status === "pending" && (!decided || decided.decision === "revise")

  // After a decision the buttons leave; focus goes to the line that says what happened, never to the page.
  const [focusOutcome, setFocusOutcome] = React.useState(false)
  React.useEffect(() => {
    if (focusOutcome) outcome.current?.focus()
  }, [focusOutcome, decided])

  const decide = async (decision: Decision, why?: string) => {
    if (!onDecide || busy) return
    setFailure(null)
    setBusy(decision)
    try {
      await onDecide(decision, why)
      setFocusOutcome(true)
      setMode("choose")
    } catch (e) {
      // A cancelled step-up changed nothing: say nothing.
      if (!isStepUpCancelled(e)) setFailure(errorCodeOf(e) ?? "UNKNOWN")
    } finally {
      setBusy(null)
    }
  }

  const ask = (m: "revise" | "deny", e: React.MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget
    setMode(m)
    setReason("")
    setError(undefined)
  }
  const cancel = () => {
    setMode("choose")
    setError(undefined)
    // The button that opened the form is gone and back; find it again by its name.
    requestAnimationFrame(() => document.getElementById(`${id}-${opener.current?.dataset.mode}`)?.focus())
  }

  const failed = failure && (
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
  )

  return (
    <div
      data-slot="agent-run-gate-panel"
      // Inside the step's card: a hairline and space set it apart, not a box of its own, so edges never nest.
      className="flex flex-col gap-4 border-t border-border pt-4"
    >
      <section aria-labelledby={`${id}-changes`} className="flex flex-col gap-2">
        {/* count-ok: the run's changes come whole, robot by robot, never a page of them. */}
        <SectionHeader id={`${id}-changes`} size="sm" as={heading} title={l.changes} count={a.changes.length} />
        <ChangesTable label={l.changesTable(a.title)} changes={a.changes} columns={l.columns} />
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section aria-labelledby={`${id}-why`} className="flex flex-col gap-2">
          <SectionHeader id={`${id}-why`} size="sm" as={heading} title={l.why} />
          <ul className="flex list-disc flex-col gap-1 pl-4 text-sm text-muted-foreground">
            {a.why.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby={`${id}-facts`} className="flex flex-col gap-2">
          <SectionHeader id={`${id}-facts`} size="sm" as={heading} title={l.factsUsed} />
          <DescriptionList variant="bare" columns={2} items={a.facts} />
        </section>
      </div>

      {/* The choice, the reason form and the outcome take turns here; the box follows each one's height. */}
      <AnimatedHeight>
        {open && mode === "choose" ? (
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            {decided?.decision === "revise" && (
              <p
                ref={outcome}
                tabIndex={-1}
                role="status"
                className="text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {l.sentBack(decided.reason ?? "")}
              </p>
            )}
            <p className="text-sm text-muted-foreground">{l.nothingMoves(held)}</p>
            {failed}
            {onDecide && (
              // Phones and tablets stack the three full width, the main one first; from 1024 px they share a row.
              <div className="grid gap-2 lg:flex lg:flex-wrap">
                <PermissionGate allowed={allowed} mode="disabled" reason={l.denied}>
                  <Button loading={busy === "approve"} onClick={() => void decide("approve")}>
                    {l.approve}
                  </Button>
                </PermissionGate>
                <PermissionGate allowed={allowed} mode="disabled" reason={l.denied}>
                  <Button id={`${id}-revise`} data-mode="revise" variant="secondary" onClick={(e) => ask("revise", e)}>
                    {l.revise}
                  </Button>
                </PermissionGate>
                <PermissionGate allowed={allowed} mode="disabled" reason={l.denied}>
                  <Button id={`${id}-deny`} data-mode="deny" variant="ghost" onClick={(e) => ask("deny", e)}>
                    {l.deny}
                  </Button>
                </PermissionGate>
              </div>
            )}
          </div>
        ) : open ? (
          // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc from the textarea bubbles here to cancel the form
          <form
            noValidate
            aria-label={mode === "revise" ? l.reviseForm : l.denyForm}
            className="flex flex-col gap-3 border-t border-border pt-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (mode === "choose") return
              if (!reason.trim()) return setError(mode === "revise" ? l.reviseRequired : l.denyRequired)
              void decide(mode, reason.trim())
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault()
                cancel()
              }
            }}
          >
            <Field
              label={mode === "revise" ? l.reviseLabel : l.denyLabel}
              hint={mode === "deny" ? l.denyHint(held) : undefined}
              error={error}
            >
              {/* eslint-disable-next-line jsx-a11y/no-autofocus -- the form opens on a press of Revise or Deny; the reason is the next thing to type */}
              <Textarea rows={3} autoFocus value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            {failed}
            <div className="grid gap-2 sm:flex">
              <Button type="submit" variant="secondary" loading={busy === mode}>
                {mode === "revise" ? l.sendBack : l.deny}
              </Button>
              <Button type="button" variant="ghost" onClick={cancel}>
                {l.cancel}
              </Button>
            </div>
          </form>
        ) : (
          <p
            ref={outcome}
            tabIndex={-1}
            role="status"
            className="border-t border-border pt-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {expiry.expired
              ? l.outcomeExpired(expiry.at)
              : decided?.decision === "deny"
                ? l.outcomeDenied(decided.reason ?? "")
                : l.outcomeApproved(step.status === "done" ? (step.result ?? undefined) : undefined)}
          </p>
        )}
      </AnimatedHeight>
    </div>
  )
}

// ---------- Sample data: incident IN-2041 at warehouse B ----------

export const sampleAgentRun: AgentRun = {
  id: "run_8c21",
  agent: "Route planner",
  goal: "Reroute around door C3",
  trigger: "Incident IN-2041, 21:58",
  tools: "Read robots, the schedule and incidents; send routes after a person approves",
  steps: [
    {
      id: "states",
      title: "Read robot states",
      tool: "robots.list",
      status: "done",
      durationMs: 900,
      result: "14 robots, 12 available",
    },
    {
      id: "incidents",
      title: "Read open incidents",
      tool: "incidents.list",
      status: "done",
      durationMs: 700,
      result: "1 open: door C3 closed",
    },
    {
      id: "forecast",
      title: "Forecast battery for each route",
      tool: "robots.forecast",
      status: "done",
      durationMs: 4100,
      result: "1715 ends the night at 27 %",
    },
    {
      id: "plan",
      title: "Plan the reroute",
      tool: "model",
      status: "done",
      durationMs: 6200,
      result: "3 robots change routes; bay C waits for 9E37",
    },
    {
      id: "dispatch",
      title: "Send the new routes to 3 robots",
      tool: "missions.dispatch",
      status: "pending",
      durationMs: 1400,
      result: "3 robots accepted their new routes",
      dependsOn: ["plan"],
      approval: {
        title: "Reroute around door C3",
        changes: [
          { robot: "Patrol dog 9E37", now: "Waiting at door C3", after: "Return to Dock 1 and charge" },
          {
            robot: "Patrol dog 1715",
            now: "Car park until 23:40, then dock",
            after: "Car park, then loading bay A and B until 05:30",
          },
          {
            robot: "AMR 12",
            now: "Pallet runs through door C3",
            after: "Pallet runs through door C2, about 40 m longer",
          },
        ],
        why: [
          "Door C3 is expected closed for at least 30 more minutes (incident update, 21:58).",
          "9E37 is at 14 % and cannot finish the loading bay after the door opens.",
          "1715 has enough charge for bays A and B and keeps the 25 % reserve.",
        ],
        facts: [
          { label: "Door C3", value: "Closed since 21:41" },
          // Below 15 % the level shows the warning shape, and says "low" to a screen reader, as in the fleet table.
          {
            label: "9E37 battery",
            value: (
              <span className="inline-flex items-center gap-2">
                <StatusGlyph status="warning" />
                14 % <span className="sr-only">low</span>
              </span>
            ),
          },
          { label: "1715 at 05:30", value: "27 %, reserve 25 %" },
          { label: "Robot data from", value: "21:58" },
        ],
        expiresAt: "2026-11-26T22:23:00Z",
      },
    },
    {
      id: "confirm",
      title: "Confirm each robot took its route",
      tool: "robots.watch",
      status: "pending",
      durationMs: 2600,
      result: "All 3 reported their new route",
      dependsOn: ["dispatch"],
    },
    {
      id: "schedule",
      title: "Update tonight's schedule",
      tool: "schedule.update",
      status: "pending",
      durationMs: 800,
      result: "Schedule saved",
      dependsOn: ["confirm"],
    },
    {
      id: "note",
      title: "Write a note on incident IN-2041",
      tool: "incidents.comment",
      status: "pending",
      durationMs: 1100,
      result: "Note added for the morning shift",
    },
  ],
}
