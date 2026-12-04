// @syncrobotic/agent-tool-permissions v0.73.0 · update: npx shadcn add @syncrobotic/agent-tool-permissions --overwrite
"use client"

import * as React from "react"
import { CircleAlert, Lock, SearchX } from "lucide-react"
import { cn } from "@/lib/utils"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { plural } from "@/registry/syncrobotic/lib/format-number"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { formatAbsolute } from "@/registry/syncrobotic/lib/relative-time"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import { Alert, AlertDescription, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/registry/syncrobotic/ui/alert-dialog"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Card } from "@/registry/syncrobotic/ui/card"
import { Code } from "@/registry/syncrobotic/ui/code"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { ResponsiveTable, type ResponsiveTableColumn } from "@/registry/syncrobotic/ui/responsive-table"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"
import { SegmentedControl, SegmentedControlItem } from "@/registry/syncrobotic/ui/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncrobotic/ui/select"

// Which tools each AI agent may call (Auto, Ask or Blocked; robot-moving tools never Auto), with a confirmation before
// a policy loosens and the call audit below.

/** What an agent may do with a tool: call it on its own, ask a person each time, or not call it at all. */
export type ToolPolicy = "auto" | "ask" | "blocked"

export type AgentTool = {
  id: string
  /** What the tool does, in words: "Send a robot to a place". */
  name: string
  /** One line on what it reads or changes. */
  description: string
  /** It changes what a robot does (moves, pauses, docks): never Auto, a person approves every call. */
  movesRobot?: boolean
}

export type ToolAgent = {
  id: string
  name: string
  description: string
  tools: AgentTool[]
}

/** Policies by agent id, then tool id. */
export type ToolPolicies = Record<string, Record<string, ToolPolicy>>

/** One change waiting to be saved. */
export type ToolPolicyChange = { agent: ToolAgent; tool: AgentTool; from: ToolPolicy; to: ToolPolicy }

export type ToolCallResult = "auto" | "approved" | "denied" | "blocked"

export type ToolCall = {
  id: string
  /** ISO 8601: written in the reader's language and time zone, and the <time> element's dateTime. */
  at: string
  /** The time as written, which wins over `at` when you pass it. */
  time?: string
  agentId: string
  toolId: string
  /** The arguments in short: `robot=9E37 to=dock-2`. */
  args: string
  result: ToolCallResult
  /** Who approved or denied it. */
  by?: string
}

const tool = {
  robotState: {
    id: "read-robot-state",
    name: "Read robot state",
    description: "Position, battery, mission and faults of any robot.",
  },
  schedule: { id: "read-schedule", name: "Read schedule", description: "Missions planned for the next 7 days." },
  camera: {
    id: "read-camera-frame",
    name: "Read camera frame",
    description: "One still from a robot's camera, not the live feed.",
  },
  alarms: { id: "read-alarms", name: "Read alarms", description: "Open and recent alarms, with who handled them." },
  draft: {
    id: "draft-schedule-change",
    name: "Draft schedule change",
    description: "A proposal people review; it changes nothing until approved.",
  },
  report: {
    id: "draft-incident-report",
    name: "Draft incident report",
    description: "A summary saved as a draft for the shift lead.",
  },
  send: {
    id: "send-robot",
    name: "Send robot to a place",
    description: "Drives a robot to a named place on the map.",
    movesRobot: true,
  },
  pause: {
    id: "pause-robot",
    name: "Pause a robot",
    description: "Holds a robot where it is until someone resumes it.",
    movesRobot: true,
  },
} satisfies Record<string, AgentTool>

// Sample data: three agents and the tools each can call.
export const sampleToolAgents: ToolAgent[] = [
  {
    id: "route-planner",
    name: "Route planner",
    description: "Plans patrols and reroutes around blocked doors.",
    tools: [tool.robotState, tool.schedule, tool.draft, tool.send, tool.pause],
  },
  {
    id: "fleet-assistant",
    name: "Fleet assistant",
    description: "Answers questions about the fleet in the chat.",
    tools: [tool.robotState, tool.schedule, tool.camera, tool.draft, tool.send, tool.pause],
  },
  {
    id: "incident-writer",
    name: "Incident writer",
    description: "Summarises incidents for the morning shift.",
    tools: [tool.robotState, tool.alarms, tool.camera, tool.report],
  },
]

export const sampleToolPolicies: ToolPolicies = {
  "route-planner": {
    "read-robot-state": "auto",
    "read-schedule": "auto",
    "draft-schedule-change": "auto",
    "send-robot": "ask",
    "pause-robot": "ask",
  },
  "fleet-assistant": {
    "read-robot-state": "auto",
    "read-schedule": "auto",
    "read-camera-frame": "ask",
    "draft-schedule-change": "ask",
    "send-robot": "blocked",
    "pause-robot": "blocked",
  },
  "incident-writer": {
    "read-robot-state": "auto",
    "read-alarms": "auto",
    "read-camera-frame": "blocked",
    "draft-incident-report": "auto",
  },
}

// Newest first. The incident writer has made no calls yet, so choosing it shows the empty state.
export const sampleToolCalls: ToolCall[] = [
  {
    id: "c9",
    at: "2026-11-26T21:58",
    agentId: "route-planner",
    toolId: "send-robot",
    args: "robot=9E37 to=dock-2",
    result: "approved",
    by: "Kai Chen",
  },
  {
    id: "c8",
    at: "2026-11-26T21:57",
    agentId: "route-planner",
    toolId: "draft-schedule-change",
    args: "route=perimeter avoid=C3",
    result: "auto",
  },
  {
    id: "c7",
    at: "2026-11-26T21:55",
    agentId: "fleet-assistant",
    toolId: "pause-robot",
    args: "robot=7F3A",
    result: "blocked",
  },
  {
    id: "c6",
    at: "2026-11-26T21:54",
    agentId: "fleet-assistant",
    toolId: "read-camera-frame",
    args: "robot=7F3A camera=front",
    result: "denied",
    by: "Ana Ruiz",
  },
  {
    id: "c5",
    at: "2026-11-26T21:52",
    agentId: "fleet-assistant",
    toolId: "read-robot-state",
    args: "robot=7F3A",
    result: "auto",
  },
  {
    id: "c4",
    at: "2026-11-26T21:40",
    agentId: "route-planner",
    toolId: "pause-robot",
    args: "robot=2C10 reason=door-C3",
    result: "approved",
    by: "Mei Lin",
  },
  {
    id: "c3",
    at: "2026-11-26T21:39",
    agentId: "route-planner",
    toolId: "read-schedule",
    args: "site=north days=1",
    result: "auto",
  },
  {
    id: "c2",
    at: "2026-11-26T21:12",
    agentId: "fleet-assistant",
    toolId: "send-robot",
    args: "robot=2C10 to=loading-bay",
    result: "blocked",
  },
  {
    id: "c1",
    at: "2026-11-26T20:05",
    agentId: "fleet-assistant",
    toolId: "read-schedule",
    args: "site=north days=7",
    result: "auto",
  },
]

export type AgentToolPermissionsLabels = {
  access: string
  accessBody: string
  policy: Record<ToolPolicy, string>
  locked: string
  changedFrom: (from: string) => string
  unsaved: (n: number) => string
  saved: string
  none: string
  discard: string
  save: string
  calls: string
  callsBody: string
  agent: string
  allAgents: string
  /** How many calls match, from the server's total. */
  callCount: (n: number) => string
  columns: { time: string; agent: string; tool: string; args: string; result: string }
  /** A call's result in words; `by` is who decided, when a person did. */
  results: { auto: string; approved: (by?: string) => string; denied: (by?: string) => string; blocked: string }
  /** The result on a phone, one word. */
  short: Record<ToolCallResult, string>
  emptyCalls: string
  emptyCallsBody: string
  emptyAgent: (agent: string) => string
  emptyAgentBody: string
  confirmTitle: (n: number) => string
  confirmBody: string
  loosening: string
  to: string
  keep: string
  confirm: string
  denied: string
  failed: string
  failedBody: string
  errors: Record<string, string>
  dismiss: string
  data?: Partial<DataStateLabels>
}

export const defaultAgentToolPermissionsLabels: AgentToolPermissionsLabels = {
  access: "Tool access",
  accessBody:
    "Auto: the agent calls the tool on its own. Ask: a person approves each call. Blocked: the agent cannot call it.",
  policy: { auto: "Auto", ask: "Ask", blocked: "Blocked" },
  locked: "Changes what a robot does, so a person approves every call. Auto is not available.",
  changedFrom: (from) => `Changed from ${from}, not saved yet`,
  unsaved: (n) => plural(n, "unsaved change", "unsaved changes"),
  saved: "Changes saved",
  none: "No unsaved changes",
  discard: "Discard",
  save: "Save changes",
  calls: "Recent tool calls",
  callsBody: "What each agent called, with what, and what happened.",
  agent: "Agent",
  allAgents: "All agents",
  callCount: (n) => plural(n, "call", "calls"),
  columns: { time: "Time", agent: "Agent", tool: "Tool", args: "Arguments", result: "Result" },
  results: {
    auto: "Allowed automatically",
    approved: (by) => `Approved by ${by ?? "a person"}`,
    denied: (by) => `Denied by ${by ?? "a person"}`,
    blocked: "Blocked by policy",
  },
  short: { auto: "Allowed", approved: "Approved", denied: "Denied", blocked: "Blocked" },
  emptyCalls: "No tool calls yet",
  emptyCallsBody: "Calls show up here as soon as an agent makes one.",
  emptyAgent: (agent) => `No calls from ${agent}`,
  emptyAgentBody: "It has not called a tool recently. Choose All agents to see the rest.",
  confirmTitle: (n) => `Loosen ${plural(n, "policy", "policies")}?`,
  confirmBody: "These agents will be able to do more without asking.",
  loosening: "Policies that loosen",
  to: "to",
  keep: "Keep them as they are",
  confirm: "Confirm and save",
  denied: "You need the agents:manage permission. A project admin can grant it.",
  failed: "That did not save",
  failedBody: "Nothing was changed. Try again.",
  errors: {},
  dismiss: "Dismiss",
}

const order: ToolPolicy[] = ["auto", "ask", "blocked"]
// Looser is a higher rank: Blocked → Ask and Ask → Auto loosen a policy, and saving them asks the person to confirm.
const rank: Record<ToolPolicy, number> = { blocked: 0, ask: 1, auto: 2 }

/** A tool that moves a robot is never Auto, whatever the data says: it is read as Ask. */
const policyOf = (p: ToolPolicies, agent: ToolAgent, t: AgentTool): ToolPolicy => {
  const v = p[agent.id]?.[t.id] ?? "ask"
  return t.movesRobot && v === "auto" ? "ask" : v
}

const changesBetween = (agents: ToolAgent[], from: ToolPolicies, to: ToolPolicies): ToolPolicyChange[] =>
  agents.flatMap((agent) =>
    agent.tools.flatMap((t) => {
      const a = policyOf(from, agent, t)
      const b = policyOf(to, agent, t)
      return a === b ? [] : [{ agent, tool: t, from: a, to: b }]
    }),
  )

const merge = (a: ToolPolicies, b: ToolPolicies): ToolPolicies => {
  const out: ToolPolicies = { ...a }
  for (const [agent, tools] of Object.entries(b)) out[agent] = { ...a[agent], ...tools }
  return out
}

// A call blocked by policy is the one an admin may want to look at (an agent tried what it may not do): the only one
// with colour. A person's no is a decision, not a fault, so it stays grey like the rest.
const resultStatus = { auto: "normal", approved: "normal", denied: "offline", blocked: "warning" } as const

/** One tool and its three-way policy. */
function ToolRow({
  agent,
  tool: t,
  value,
  saved,
  allowed,
  deniedId,
  labels: l,
  onChange,
}: {
  agent: ToolAgent
  tool: AgentTool
  value: ToolPolicy
  saved: ToolPolicy
  allowed: boolean
  deniedId: string
  labels: AgentToolPermissionsLabels
  onChange: (v: ToolPolicy) => void
}) {
  const id = React.useId()
  const describedBy =
    [t.movesRobot ? `${id}-locked` : "", allowed ? "" : deniedId].filter(Boolean).join(" ") || undefined
  return (
    <li
      data-slot="agent-tool-row"
      className="flex flex-col gap-3 border-b border-border px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <span id={`${id}-name`} className="text-sm font-medium">
          {t.name}
        </span>
        <span className="text-xs text-pretty text-muted-foreground">{t.description}</span>
        {/* Auto is not taken away silently: the reason is said in words, beside the lock, and read with the control. */}
        {t.movesRobot && (
          <span id={`${id}-locked`} className="flex items-start gap-2 text-xs text-muted-foreground">
            <Lock aria-hidden="true" className="size-4 shrink-0" />
            {l.locked}
          </span>
        )}
        <Reveal open={value !== saved} className="-mt-1">
          {value !== saved && (
            <span data-slot="agent-tool-changed" className="block pt-1 text-xs text-foreground">
              {l.changedFrom(l.policy[saved])}
            </span>
          )}
        </Reveal>
      </div>
      <SegmentedControl
        aria-label={`${t.name}, ${agent.name}`}
        aria-describedby={describedBy}
        value={value}
        onValueChange={(v) => v && onChange(v as ToolPolicy)}
        className="h-(--h-sm) shrink-0 sm:w-64"
      >
        {order.map((p) => (
          <SegmentedControlItem key={p} value={p} disabled={!allowed || (p === "auto" && t.movesRobot)}>
            {l.policy[p]}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </li>
  )
}

export type AgentToolPermissionsContentProps = {
  agents: ToolAgent[]
  /** The saved policies. A tool missing from them is Ask; a tool that moves a robot is never Auto. */
  policies: ToolPolicies
  /**
   * Saves the new policies, with what changed, after the person confirmed any loosening. Loosening is sensitive: run it
   * through your step-up. Resolve once saved, and pass the saved policies back.
   */
  onSave?: (policies: ToolPolicies, changes: ToolPolicyChange[]) => Promise<void>
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  /** One page of the call audit, newest first, filtered by `agentFilter` on the server. Omit to leave the audit out. */
  calls?: ListPage<ToolCall>
  callsQuery?: ListQuery
  onCallsQueryChange?: (query: ListQuery) => void
  /** An agent's id, or "all". */
  agentFilter?: string
  /** A new agent; the block also sends the calls back to page 1. */
  onAgentFilterChange?: (agentId: string) => void
  callsState?: DataStateKind
  callsError?: DataStateError | null
  onCallsRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { manage?: string }
  locale?: string
  timeZone?: string
  labels?: Partial<AgentToolPermissionsLabels>
  className?: string
}

/**
 * Which tools each AI agent may call, from your data: Auto, Ask (a person approves each call) or Blocked. Tools that
 * move a robot are never Auto. Changes collect until Save, a promise gated by agents:manage; loosening a policy asks to
 * confirm first. Under it, one page of the call audit with the server's total.
 */
export function AgentToolPermissionsContent({
  agents,
  policies,
  onSave,
  state = "ready",
  error,
  onRetry,
  calls,
  callsQuery = { page: 1, limit: 20 },
  onCallsQueryChange,
  agentFilter = "all",
  onAgentFilterChange,
  callsState = "ready",
  callsError,
  onCallsRetry,
  can,
  permissions,
  locale,
  timeZone,
  labels,
  className,
}: AgentToolPermissionsContentProps) {
  const l = { ...defaultAgentToolPermissionsLabels, ...labels }
  const mayManage = can ? can(permissions?.manage ?? "agents:manage") : true
  const deniedId = React.useId()
  const [edits, setEdits] = React.useState<ToolPolicies>({})
  const [justSaved, setJustSaved] = React.useState(false)
  const [confirming, setConfirming] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [failure, setFailure] = React.useState<string | null>(null)

  const draft = merge(policies, edits)
  const changes = changesBetween(agents, policies, draft)
  const loosened = changes.filter((c) => rank[c.to] > rank[c.from])

  const set = (agent: ToolAgent, t: AgentTool, v: ToolPolicy) => {
    if (!mayManage || (t.movesRobot && v === "auto")) return
    setJustSaved(false)
    setEdits((d) => ({ ...d, [agent.id]: { ...d[agent.id], [t.id]: v } }))
  }
  const commit = async () => {
    setConfirming(false)
    if (!onSave) return
    setFailure(null)
    setBusy(true)
    try {
      await onSave(draft, changes)
      setEdits({})
      setJustSaved(true)
    } catch (e) {
      // A cancelled step-up changed nothing: the changes stay, unsaved, and nothing is said.
      if (!isStepUpCancelled(e)) setFailure(errorCodeOf(e) ?? "UNKNOWN")
    } finally {
      setBusy(false)
    }
  }
  const save = () => (loosened.length ? setConfirming(true) : void commit())
  const discard = () => {
    setEdits({})
    setJustSaved(false)
  }

  const agentById = new Map(agents.map((a) => [a.id, a]))
  const toolName = (c: ToolCall) => agentById.get(c.agentId)?.tools.find((t) => t.id === c.toolId)?.name ?? c.toolId
  const agentName = (c: ToolCall) => agentById.get(c.agentId)?.name ?? c.agentId
  const filterName = agentById.get(agentFilter)?.name
  const when = (c: ToolCall) => c.time ?? formatAbsolute(c.at, { locale, timeZone })
  const resultWord = (c: ToolCall) =>
    c.result === "approved"
      ? l.results.approved(c.by)
      : c.result === "denied"
        ? l.results.denied(c.by)
        : l.results[c.result]

  // One list of columns: the tool is the row's title on a phone, the result in a word its trailing state, the agent and
  // the time the line under it; the arguments and who decided stay in the table.
  const columns: ResponsiveTableColumn<ToolCall>[] = [
    {
      id: "time",
      header: l.columns.time,
      cell: (c) => <time dateTime={c.at}>{when(c)}</time>,
      className: "whitespace-nowrap text-muted-foreground tabular-nums",
    },
    { id: "agent", header: l.columns.agent, cell: agentName, className: "whitespace-nowrap" },
    {
      id: "tool",
      header: l.columns.tool,
      phone: "title",
      cell: (c) => <span className="font-medium">{toolName(c)}</span>,
      phoneCell: toolName,
    },
    {
      id: "args",
      header: l.columns.args,
      phone: "hidden",
      cell: (c) => <Code className="text-xs">{c.args}</Code>,
      wrap: true,
      className: "hidden lg:table-cell",
    },
    {
      id: "result",
      header: l.columns.result,
      phone: "trailing",
      cell: (c) => <InlineStatus status={resultStatus[c.result]}>{resultWord(c)}</InlineStatus>,
      phoneCell: (c) => <InlineStatus status={resultStatus[c.result]}>{l.short[c.result]}</InlineStatus>,
    },
  ]

  const callsLoaded = callsState !== "loading" && callsState !== "error" && callsState !== "forbidden"

  return (
    <div data-slot="agent-tool-permissions" className={cn("flex flex-col gap-8", className)}>
      <section aria-labelledby="tool-access-title" className="flex flex-col gap-4">
        <SectionHeader id="tool-access-title" title={l.access} description={l.accessBody} />
        <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
          <div className="flex flex-col gap-4">
            {/* Without the permission every policy stays in view, disabled, and this line says why. */}
            {!mayManage && (
              <p id={deniedId} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Lock aria-hidden="true" className="size-4 shrink-0" />
                {l.denied}
              </p>
            )}
            {/* The save row: how many changes wait, then Discard and Save; on a phone the count takes its own line above them.
                It pins under the shell's top bar (--shell-top) on the shell's surface, like a sticky TabsList, so Save stays in
                reach while the rows of a long list are changed. */}
            <div className="sticky top-[var(--shell-top,0)] z-10 flex flex-wrap items-center justify-end gap-2 bg-[var(--shell-surface,var(--color-background))] py-2">
              <span role="status" className="mr-auto text-sm text-muted-foreground tabular-nums max-sm:w-full">
                {changes.length ? l.unsaved(changes.length) : justSaved ? l.saved : l.none}
              </span>
              <Button variant="ghost" onClick={discard} disabled={!changes.length || busy}>
                {l.discard}
              </Button>
              <PermissionGate allowed={mayManage} mode="disabled" reason={l.denied}>
                <Button onClick={save} disabled={!changes.length || !onSave} loading={busy}>
                  {l.save}
                </Button>
              </PermissionGate>
            </div>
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
            {agents.map((agent) => (
              <Card key={agent.id} className="gap-0 p-0">
                <SectionHeader
                  variant="surface"
                  id={`tool-access-${agent.id}`}
                  title={agent.name}
                  description={agent.description}
                  className="border-b border-border px-4 py-3"
                />
                <ul aria-labelledby={`tool-access-${agent.id}`}>
                  {agent.tools.map((t) => (
                    <ToolRow
                      key={t.id}
                      agent={agent}
                      tool={t}
                      value={policyOf(draft, agent, t)}
                      saved={policyOf(policies, agent, t)}
                      allowed={mayManage}
                      deniedId={deniedId}
                      labels={l}
                      onChange={(v) => set(agent, t, v)}
                    />
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </DataState>
      </section>

      {calls && (
        <section aria-labelledby="tool-calls-title" className="flex flex-col gap-4">
          <SectionHeader id="tool-calls-title" title={l.calls} description={l.callsBody} />
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={agentFilter}
              onValueChange={(v) => {
                onAgentFilterChange?.(v)
                if (callsQuery.page !== 1) onCallsQueryChange?.({ ...callsQuery, page: 1 })
              }}
            >
              <SelectTrigger aria-label={l.agent} className="w-full sm:w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{l.allAgents}</SelectItem>
                {agents.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {callsLoaded && (
              <span role="status" className="text-sm text-muted-foreground tabular-nums max-sm:w-full sm:ml-auto">
                {l.callCount(calls.total)}
              </span>
            )}
          </div>
          <DataState
            state={callsState === "empty" ? "ready" : callsState}
            error={callsError}
            onRetry={onCallsRetry}
            labels={l.data}
          >
            <ResponsiveTable
              label={l.calls}
              rows={calls.items}
              columns={columns}
              rowKey={(c) => c.id}
              empty={
                <EmptyState
                  size="inline"
                  icon={SearchX}
                  title={filterName ? l.emptyAgent(filterName) : l.emptyCalls}
                  description={filterName ? l.emptyAgentBody : l.emptyCallsBody}
                />
              }
            />
          </DataState>
          {callsLoaded && onCallsQueryChange && calls.total > callsQuery.limit && (
            <Pagination
              page={callsQuery.page - 1}
              pageSize={callsQuery.limit}
              total={calls.total}
              onPageChange={(p) => onCallsQueryChange({ ...callsQuery, page: p + 1 })}
              locale={locale}
            />
          )}
        </section>
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{l.confirmTitle(loosened.length)}</AlertDialogTitle>
            <AlertDialogDescription>{l.confirmBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <ul aria-label={l.loosening} className="flex flex-col gap-1 text-sm">
            {loosened.map((c) => (
              <li key={`${c.agent.id}/${c.tool.id}`}>
                <span className="font-medium">{c.agent.name}</span>, {c.tool.name}:{" "}
                <span className="whitespace-nowrap">
                  {l.policy[c.from]} <span aria-hidden="true">→</span>
                  <span className="sr-only">{l.to}</span> {l.policy[c.to]}
                </span>
              </li>
            ))}
          </ul>
          <AlertDialogFooter>
            <AlertDialogCancel>{l.keep}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void commit()}>{l.confirm}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
