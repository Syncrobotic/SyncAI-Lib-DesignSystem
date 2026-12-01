// @syncrobotic/agent-run-gate-demo v0.64.0 · update: npx shadcn add @syncrobotic/agent-run-gate-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { prefersReducedMotion } from "@/registry/syncrobotic/hooks/use-reduced-motion"
import type { TraceStatus } from "@/registry/syncrobotic/ui/trace"
import {
  AgentRunGateContent,
  agentRunDependents,
  sampleAgentRun,
  type AgentRun,
  type AgentRunDecision,
  type AgentRunGateContentProps,
  type AgentRunStep,
} from "@/registry/syncrobotic/blocks/agent-run-gate"

// AgentRunGateContent on sample data in a sample app shell: the agent-run-gate demo, to see it working or to start a
// prototype. A script plays the run's events: after a decision the steps that can run do, one by one.

/** How long each step runs after a decision, in the sample's script. */
const STEP_MS = 1200
/** The pause between one step settling and the next starting. */
const GAP_MS = 200
// The clock at the sample's evening: 25 minutes before the gate expires.
const sampleNow = Date.parse("2026-11-26T21:58:00Z")

/** The next step that can run now: the first one waiting, unless it is a gate nobody has approved. */
const nextRunnable = (steps: AgentRunStep[]) => {
  const next = steps.find((s) => s.status === "pending")
  return next && (!next.approval || next.approval.decision?.decision === "approve") ? next : undefined
}
const setStatus = (steps: AgentRunStep[], ids: Iterable<string>, status: TraceStatus) => {
  const set = new Set(ids)
  return steps.map((s) => (set.has(s.id) ? { ...s, status } : s))
}

/**
 * An agent run that stops before a step that would move robots and shows the change, why and when it expires, for a
 * person to Approve, Revise or Deny; AgentRunGateContent drops the frame.
 */
export function AgentRunGate({
  run: initial = sampleAgentRun,
  onDecide,
  ...props
}: Partial<Omit<AgentRunGateContentProps, "className" | "headingLevel">> = {}) {
  const [run, setRun] = React.useState<AgentRun>(initial)
  const [playing, setPlaying] = React.useState(false)

  // The script: a running step settles after STEP_MS, then the next one that can run starts. Every change is on a timer,
  // so the effect only schedules; the cleanup drops what is pending when the run moves on or the demo leaves.
  React.useEffect(() => {
    if (!playing) return
    const running = run.steps.find((s) => s.status === "running")
    if (running) {
      const t = setTimeout(() => setRun((r) => ({ ...r, steps: setStatus(r.steps, [running.id], "done") })), STEP_MS)
      return () => clearTimeout(t)
    }
    const next = nextRunnable(run.steps)
    if (!next) return
    const t = setTimeout(() => {
      setRun((r) => {
        if (!prefersReducedMotion()) return { ...r, steps: setStatus(r.steps, [next.id], "running") }
        // Under reduced motion every step that can run settles at once, up to the next gate nobody has approved.
        let steps = r.steps
        for (let s = nextRunnable(steps); s; s = nextRunnable(steps)) steps = setStatus(steps, [s.id], "done")
        return { ...r, steps }
      })
    }, GAP_MS)
    return () => clearTimeout(t)
  }, [playing, run])

  const decide = async (d: AgentRunDecision) => {
    await onDecide?.(d)
    setRun((r) => {
      const steps = r.steps.map((s) =>
        s.id === d.stepId && s.approval
          ? { ...s, approval: { ...s.approval, decision: { decision: d.decision, reason: d.reason } } }
          : s,
      )
      if (d.decision === "approve")
        return { ...r, steps: setStatus(steps, [d.stepId], prefersReducedMotion() ? "done" : "running") }
      // Skipped, not failed: nothing went wrong, a person said no.
      if (d.decision === "deny")
        return { ...r, steps: setStatus(steps, agentRunDependents(steps, d.stepId), "skipped") }
      return { ...r, steps }
    })
    if (d.decision !== "revise") setPlaying(true)
  }

  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Route planner run" user={sampleUser}>
      <AgentRunGateContent now={sampleNow} timeZone="UTC" {...props} run={run} onDecide={decide} headingLevel={2} />
    </AppShell>
  )
}
