// @syncrobotic/agent-approval v0.73.0 · update: npx shadcn add @syncrobotic/agent-approval --overwrite
"use client"

import * as React from "react"
import { Check, CircleAlert, Sparkles } from "lucide-react"
import { useNow } from "@/registry/syncrobotic/hooks/use-now"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatRelative, toTime } from "@/registry/syncrobotic/lib/relative-time"
import { StatusEyebrow } from "@/registry/syncrobotic/shell/status-eyebrow"
import { Alert, AlertDescription, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { Field } from "@/registry/syncrobotic/ui/field"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { AnimatedHeight, Reveal } from "@/registry/syncrobotic/ui/reveal"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncrobotic/ui/table"
import { Textarea } from "@/registry/syncrobotic/ui/textarea"

// An agent's proposed change, before and after per robot, why, and what it does not know; approve or send back with a
// reason.

export type AgentProposalChange = { robot: string; before: string; after: string }

export type AgentProposal = {
  id: string
  /** The change in words: "Reroute around door C3". */
  title: string
  agent: string
  /** What it is for: "incident IN-2041". */
  source?: string
  changes: AgentProposalChange[]
  why: string[]
  /** What the agent does not know, said before anyone approves. */
  unknowns: string[]
  /** ISO 8601. Past it the proposal expires; it never applies itself. */
  expiresAt: string
  status: "open" | "approved" | "rejected" | "expired"
  /** Who approved or sent it back. */
  decidedBy?: string
  /** What happened after the decision: "Sent to the robots. 9E37 is heading to Dock 1." */
  outcome?: string
}

export type AgentApprovalLabels = {
  /** The eyebrow while it waits; `expires` is relative ("in 25 minutes"), empty until the clock is known. */
  waiting: (expires: string) => string
  approved: (by?: string) => string
  rejected: (by?: string) => string
  expired: string
  proposedBy: (agent: string, source?: string) => string
  changes: string
  columns: { robot: string; before: string; after: string }
  why: string
  unknowns: string
  approve: string
  reject: string
  planner: string
  reason: string
  reasonRequired: string
  send: string
  cancel: string
  /** The line after an approval, when the proposal has no `outcome`. */
  approvedOutcome: string
  rejectedOutcome: (agent: string) => string
  expiredOutcome: string
  denied: string
  failed: string
  failedBody: string
  errors: Record<string, string>
  dismiss: string
  data?: Partial<DataStateLabels>
}

export const defaultAgentApprovalLabels: AgentApprovalLabels = {
  waiting: (expires) => (expires ? `Needs your approval · expires ${expires}` : "Needs your approval"),
  approved: (by) => (by ? `Approved by ${by}` : "Approved"),
  rejected: (by) => (by ? `Sent back by ${by}` : "Sent back"),
  expired: "Expired",
  proposedBy: (agent, source) => (source ? `Proposed by ${agent} for ${source}` : `Proposed by ${agent}`),
  changes: "What changes",
  columns: { robot: "Robot", before: "Now", after: "After" },
  why: "Why",
  unknowns: "What it does not know",
  approve: "Approve and send to robots",
  reject: "Send back",
  planner: "Open in the planner",
  reason: "What should change?",
  reasonRequired: "Say what to change, so the agent can propose again.",
  send: "Send back",
  cancel: "Cancel",
  approvedOutcome: "Sent to the robots.",
  rejectedOutcome: (agent) => `Sent back to ${agent} with your reason. Nothing changed.`,
  expiredOutcome: "It expired before anyone decided. Nothing changed; the agent can propose again.",
  denied: "You need the agents:approve permission. A project admin can grant it.",
  failed: "That did not work",
  failedBody: "Nothing was changed. Try again.",
  errors: {},
  dismiss: "Dismiss",
}

export type AgentApprovalContentProps = {
  /** The proposal; omit it while it loads. */
  proposal?: AgentProposal
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  /** Run it through your step-up; resolve once the server took it, then pass the proposal back as approved. */
  onApprove?: () => Promise<void>
  /** Sends it back with the person's reason. */
  onReject?: (reason: string) => Promise<void>
  /** Where the plan opens in full. */
  plannerHref?: string
  /** Your router's link (e.g. next/link), for `plannerHref`. */
  linkAs?: React.ElementType
  can?: (permission: string) => boolean
  permissions?: { approve?: string }
  /** ms since the epoch, for the expiry; the clock when omitted. */
  now?: number
  locale?: string
  labels?: Partial<AgentApprovalLabels>
}

/**
 * An agent's proposed change, before and after per robot, why, and what it does not know; approve or send back with a
 * reason. Nothing moves until a person says so, and the proposal expires rather than applying itself. Approve and Send
 * back are promises gated by agents:approve, disabled with the reason.
 */
export function AgentApprovalContent({
  proposal: p,
  state = "ready",
  error,
  onRetry,
  onApprove,
  onReject,
  plannerHref,
  linkAs: Link = "a",
  can,
  permissions,
  now: nowProp,
  locale,
  labels,
}: AgentApprovalContentProps) {
  const l = { ...defaultAgentApprovalLabels, ...labels }
  const mayApprove = can ? can(permissions?.approve ?? "agents:approve") : true
  const clock = useNow(nowProp === undefined ? 30_000 : null)
  const now = nowProp ?? clock
  const id = React.useId()
  const [rejecting, setRejecting] = React.useState(false)
  const [reason, setReason] = React.useState("")
  const [reasonError, setReasonError] = React.useState<string>()
  const [busy, setBusy] = React.useState<"approve" | "reject" | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const outcome = React.useRef<HTMLParagraphElement>(null)
  const [decidedHere, setDecidedHere] = React.useState(false)

  const expiresAt = toTime(p?.expiresAt)
  const status = p?.status === "open" && now !== null && expiresAt !== null && now >= expiresAt ? "expired" : p?.status
  const decided = status !== "open"
  // After a decision here the buttons leave; focus goes to the line that says what happened, never to the page.
  React.useEffect(() => {
    if (decidedHere && decided) outcome.current?.focus()
  }, [decidedHere, decided])

  const run = async (which: "approve" | "reject", action: () => Promise<void>) => {
    setFailure(null)
    setBusy(which)
    try {
      await action()
      setDecidedHere(true)
      setRejecting(false)
      setReason("")
    } catch (e) {
      if (!isStepUpCancelled(e)) setFailure(errorCodeOf(e) ?? "UNKNOWN")
    } finally {
      setBusy(null)
    }
  }

  const eyebrow = !p
    ? ""
    : status === "approved"
      ? l.approved(p.decidedBy)
      : status === "rejected"
        ? l.rejected(p.decidedBy)
        : status === "expired"
          ? l.expired
          : l.waiting(
              now === null || expiresAt === null ? "" : formatRelative(expiresAt, { now, locale, minUnit: "minute" }),
            )

  return (
    <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
      {p && (
        <div data-slot="agent-approval" className="flex max-w-5xl flex-col gap-6">
          <div className="flex flex-col gap-1">
            {/* Colour only while it needs someone; decided or expired it is calm, and expired is grey. */}
            <StatusEyebrow status={status === "open" ? "warning" : status === "expired" ? "offline" : "normal"}>
              {eyebrow}
            </StatusEyebrow>
            <h2 className="text-base font-bold">{p.title}</h2>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles aria-hidden="true" className="size-4 shrink-0" />
              {/* A reference (IN-2041) keeps its hyphen on one line: a non-breaking hyphen, read the same. */}
              <span>{l.proposedBy(p.agent, p.source?.replace(/-/g, "\u2011"))}</span>
            </p>
          </div>

          <section aria-labelledby={`${id}-changes`} className="flex flex-col gap-3">
            <h3 id={`${id}-changes`} className="text-sm font-medium">
              {l.changes}
            </h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{l.columns.robot}</TableHead>
                  <TableHead className="hidden sm:table-cell">{l.columns.before}</TableHead>
                  <TableHead className="hidden sm:table-cell">{l.columns.after}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.changes.map((c) => (
                  <TableRow key={c.robot}>
                    <TableCell className="py-3 align-top whitespace-normal sm:align-middle">
                      <span className="font-medium sm:whitespace-nowrap">{c.robot}</span>
                      {/* On a phone the before and after stack under the robot, so the approver sees both without scrolling. */}
                      <dl className="mt-2 flex flex-col gap-1 sm:hidden">
                        <dt className="text-xs text-muted-foreground">{l.columns.before}</dt>
                        <dd className="text-muted-foreground">{c.before}</dd>
                        <dt className="mt-1 text-xs text-muted-foreground">{l.columns.after}</dt>
                        <dd>{c.after}</dd>
                      </dl>
                    </TableCell>
                    <TableCell className="hidden whitespace-normal text-muted-foreground sm:table-cell">
                      {c.before}
                    </TableCell>
                    <TableCell className="hidden whitespace-normal sm:table-cell">{c.after}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["why", l.why, p.why],
                ["unknowns", l.unknowns, p.unknowns],
              ] as const
            ).map(([key, title, lines]) => (
              <section
                key={key}
                aria-labelledby={`${id}-${key}`}
                className="flex flex-col gap-2 rounded-md bg-card p-4 ring-1 ring-border"
              >
                <h3 id={`${id}-${key}`} className="text-sm font-medium">
                  {title}
                </h3>
                <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <Reveal open={!!failure} className="-mt-6">
            {failure && (
              <div className="pt-6">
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

          {/* The actions, the send-back form and the outcome take turns here; the box follows each one's height. */}
          <AnimatedHeight>
            {decided ? (
              <p
                ref={outcome}
                tabIndex={-1}
                role="status"
                className="flex items-center gap-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Check aria-hidden="true" className="size-4 shrink-0" />
                {status === "approved"
                  ? (p.outcome ?? l.approvedOutcome)
                  : status === "rejected"
                    ? (p.outcome ?? l.rejectedOutcome(p.agent))
                    : l.expiredOutcome}
              </p>
            ) : rejecting && onReject ? (
              <form
                noValidate
                className="flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!reason.trim()) return setReasonError(l.reasonRequired)
                  setReasonError(undefined)
                  void run("reject", () => onReject(reason.trim()))
                }}
              >
                <Field label={l.reason} error={reasonError}>
                  {/* eslint-disable-next-line jsx-a11y/no-autofocus -- the form opens on a press of Send back; the reason is the next thing to type */}
                  <Textarea rows={3} autoFocus value={reason} onChange={(e) => setReason(e.target.value)} />
                </Field>
                <div className="flex gap-2">
                  <Button type="submit" variant="secondary" loading={busy === "reject"}>
                    {l.send}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setRejecting(false)}>
                    {l.cancel}
                  </Button>
                </div>
              </form>
            ) : (
              <div
                // On phones and tablets the actions stack full width (the main one first), so none is left alone on a line;
                // from 1024 px, where the content beside the shell's sidebar has room, they share a row.
                className="grid gap-2 border-t border-border pt-4 lg:flex lg:flex-wrap"
              >
                {/* The page's main action at 48 px, and the row at its height: one height per row. */}
                {onApprove && (
                  <PermissionGate allowed={mayApprove} mode="disabled" reason={l.denied}>
                    <Button size="lg" loading={busy === "approve"} onClick={() => void run("approve", onApprove)}>
                      {l.approve}
                    </Button>
                  </PermissionGate>
                )}
                {onReject && (
                  <PermissionGate allowed={mayApprove} mode="disabled" reason={l.denied}>
                    <Button size="lg" variant="secondary" onClick={() => setRejecting(true)}>
                      {l.reject}
                    </Button>
                  </PermissionGate>
                )}
                {plannerHref && (
                  <Button asChild size="lg" variant="ghost">
                    <Link href={plannerHref}>{l.planner}</Link>
                  </Button>
                )}
              </div>
            )}
          </AnimatedHeight>
        </div>
      )}
    </DataState>
  )
}

/** A proposal waiting for a person: the sample the demo and the stories show. */
export const sampleAgentProposal: AgentProposal = {
  id: "prop_c3",
  title: "Reroute around door C3",
  agent: "Route planner",
  source: "incident IN-2041",
  changes: [
    { robot: "Patrol dog 9E37", before: "Loading bay sweep, waiting at door C3", after: "Return to Dock 1 and charge" },
    {
      robot: "Patrol dog 1715",
      before: "Car park until 23:00, then dock",
      after: "Car park, then Loading bay A–B (skips C) until 01:30",
    },
  ],
  why: [
    "Door C3 is expected closed for at least 30 more minutes (incident update, 21:58).",
    "9E37 is at 14 % and cannot finish the sweep after the door opens.",
    "1715 ends its car park round at 23:00 with 58 %, enough for bays A and B.",
  ],
  unknowns: [
    "Whether bay C has deliveries tonight. It is left unpatrolled until 9E37 returns.",
    "Battery forecast is from the last 7 nights; cold nights use more.",
  ],
  expiresAt: "2026-11-26T22:23:00Z",
  status: "open",
}
