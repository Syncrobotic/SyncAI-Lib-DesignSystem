// @syncrobotic/agent-run-outcome v0.85.0 · update: npx shadcn add @syncrobotic/agent-run-outcome --overwrite
"use client"

import * as React from "react"
import { CircleAlert, RotateCw, Sparkles } from "lucide-react"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { formatAbsolute } from "@/registry/syncrobotic/lib/relative-time"
import { InlineStatus, StatusEyebrow } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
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
  AlertDialogTrigger,
} from "@/registry/syncrobotic/ui/alert-dialog"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Code } from "@/registry/syncrobotic/ui/code"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { MetricCard, MetricGrid } from "@/registry/syncrobotic/ui/metric-card"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { ResponsiveTable, type ResponsiveTableColumn } from "@/registry/syncrobotic/ui/responsive-table"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"

// A fleet run's result robot by robot (succeeded, failed, skipped, not verified), with counts, the robots that need
// someone first and Retry failed; AgentRunOutcomeContent drops the frame.

/*
  What an ended run did to the fleet, robot by robot: succeeded, failed, skipped, or not verified (sent, never confirmed;
  never counted as a success). Retry failed asks first and names the failed robots it will move; a robot that is not
  verified is left out, since sending twice could move it twice. The counts are the server's; the robots one page of
  them, those that need someone first.
*/

export type AgentRunResult = "succeeded" | "failed" | "skipped" | "unverified" | "retrying"

export type AgentRunRobotOutcome = {
  robot: string
  result: AgentRunResult
  /** What happened, in words: where it docked, the reason it failed, why it was skipped, what was last heard. */
  detail: string
  /** ISO 8601 of the result, written in the reader's language and time zone. */
  at?: string
  /** The result's time as written, when there is no `at`. */
  time?: string
}

export type AgentRunSummary = {
  id: string
  agent: string
  goal: string
  /** ISO 8601 of the end. */
  endedAt?: string
  /** Who approved the run, when a person did. */
  approvedBy?: string
  /** The end as written ("Ended 22:46"), when there is no `endedAt`. */
  ended?: string
}

export type AgentRunOutcomeLabels = {
  state: { retrying: string; failed: (n: number) => string; unverified: (n: number) => string; ended: string }
  /** The line under the title: when it ended and who approved it. */
  ended: (time: string, approvedBy?: string) => string
  trace: string
  metrics: { succeeded: string; failed: string; unverified: string; skipped: string }
  of: (total: number) => string
  captions: {
    succeeded: string
    retrying: (n: number) => string
    failed: string
    noneFailed: string
    unverified: string
    allReplied: string
    skipped: string
  }
  robots: string
  table: string
  columns: { robot: string; result: string; detail: string; time: string }
  results: Record<AgentRunResult, string>
  retryHint: (failed: number) => string
  nothingToRetry: string
  retry: (failed: number) => string
  confirmTitle: (failed: number) => string
  confirmBody: string
  /** Under the failed robots listed in the dialog, when the rest are on other pages. */
  more: (n: number) => string
  confirm: string
  notNow: string
  retrying: (n: number) => string
  retried: (succeeded: number, failed: number) => string
  empty: string
  emptyBody: string
  denied: string
  failed: string
  failedBody: string
  errors: Record<string, string>
  dismiss: string
  data?: Partial<DataStateLabels>
}

const robots = (n: number) => `${formatCount(n)} ${n === 1 ? "robot" : "robots"}`

export const defaultAgentRunOutcomeLabels: AgentRunOutcomeLabels = {
  state: {
    retrying: "Retrying",
    failed: (n) => `Ended, ${formatCount(n)} failed`,
    unverified: (n) => `Ended, ${formatCount(n)} not verified`,
    ended: "Ended",
  },
  ended: (time, by) => (by ? `Ended ${time}, approved by ${by}` : `Ended ${time}`),
  trace: "Open the run's steps",
  metrics: { succeeded: "Succeeded", failed: "Failed", unverified: "Not verified", skipped: "Skipped" },
  of: (total) => `/ ${formatCount(total)}`,
  captions: {
    succeeded: "Confirmed by the robot",
    retrying: (n) => `Retrying ${formatCount(n)}`,
    failed: "Each says why below",
    noneFailed: "None",
    unverified: "Sent, but no reply: check on the floor",
    allReplied: "Every robot replied",
    skipped: "Left as they were",
  },
  robots: "Robots",
  table: "Robots in this run",
  columns: { robot: "Robot", result: "Result", detail: "Detail", time: "Time" },
  results: {
    succeeded: "Succeeded",
    failed: "Failed",
    unverified: "Not verified",
    skipped: "Skipped",
    retrying: "Retrying",
  },
  retryHint: (failed) =>
    `Retry sends the command again to the ${formatCount(failed)} failed only. Robots not verified are left out: the command may have arrived.`,
  nothingToRetry: "Nothing failed, so there is nothing to retry.",
  retry: (failed) => (failed ? `Retry ${formatCount(failed)} failed` : "Retry failed"),
  confirmTitle: (failed) => `Send the command again to ${robots(failed)}?`,
  confirmBody: "They will move as the run asked. The robots not verified are left out.",
  more: (n) => `And ${robots(n)} more`,
  confirm: "Send again",
  notNow: "Not now",
  retrying: (n) => `Retrying ${formatCount(n)} failed ${n === 1 ? "robot" : "robots"}.`,
  retried: (ok, failed) => `Retry finished: ${formatCount(ok)} succeeded, ${formatCount(failed)} failed again.`,
  empty: "No robots in this run",
  emptyBody: "The run ended before it sent a command to any robot.",
  denied: "You need the agents:run permission. A project admin can grant it.",
  failed: "That did not work",
  failedBody: "Nothing was sent. Try again.",
  errors: {},
  dismiss: "Dismiss",
}

// Each result is a shape and a word; colour only for what needs someone: a failure (danger) and a result nobody has
// confirmed (warning). Success and skipped are calm.
const tone: Record<AgentRunResult, Status> = {
  succeeded: "normal",
  failed: "danger",
  unverified: "warning",
  skipped: "offline",
  retrying: "active",
}

export type AgentRunOutcomeContentProps = {
  /** The run's facts; omit while it loads. */
  run?: AgentRunSummary
  /** One page of the run's robots in the server's order (failed, not verified, retrying, then the rest), and its total. */
  page: ListPage<AgentRunRobotOutcome>
  query: ListQuery
  onQueryChange: (query: ListQuery) => void
  /** How many robots have each result, from the server's summary. */
  counts: Partial<Record<AgentRunResult, number>>
  /**
   * Sends the command again to every failed robot, never to one not verified. Run it through your step-up; set those
   * robots to `retrying`, then to their new result, in `page` and `counts`.
   */
  onRetryFailed?: () => Promise<void>
  /** Where the run's steps are: its trace. */
  traceHref?: string
  /** Your router's link (e.g. next/link), for `traceHref`. */
  linkAs?: React.ElementType
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { retry?: string }
  locale?: string
  timeZone?: string
  /** The level of the run's title: 2 under a page's title, 3 in a sheet or a section. */
  headingLevel?: 2 | 3
  labels?: Partial<AgentRunOutcomeLabels>
  className?: string
}

/**
 * The result without a frame, from your data: the run's state and goal, the server's count per result, and one page of
 * robots, those that need someone first, with Retry failed above them (a promise gated by agents:run).
 */
export function AgentRunOutcomeContent({
  run,
  page,
  query,
  onQueryChange,
  counts,
  onRetryFailed,
  traceHref,
  linkAs: Link = "a",
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  locale,
  timeZone,
  headingLevel = 2,
  labels,
  className,
}: AgentRunOutcomeContentProps) {
  const l = {
    ...defaultAgentRunOutcomeLabels,
    ...labels,
    state: { ...defaultAgentRunOutcomeLabels.state, ...labels?.state },
    captions: { ...defaultAgentRunOutcomeLabels.captions, ...labels?.captions },
  }
  const mayRetry = can ? can(permissions?.retry ?? "agents:run") : true
  const n = (r: AgentRunResult) => counts[r] ?? 0
  const failed = n("failed")
  const unverified = n("unverified")
  const retrying = n("retrying")
  const total = page.total
  const [said, setSaid] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [failure, setFailure] = React.useState<string | null>(null)
  // The successes when a retry started: once nothing is retrying, the difference is what the retry fixed.
  const [since, setSince] = React.useState<number | null>(null)
  if (since !== null && retrying === 0 && !busy) {
    setSince(null)
    setSaid(l.retried(Math.max(0, n("succeeded") - since), failed))
  }

  const retryFailed = async () => {
    if (!onRetryFailed || !failed) return
    setFailure(null)
    setBusy(true)
    setSince(n("succeeded"))
    setSaid(l.retrying(failed))
    try {
      await onRetryFailed()
    } catch (e) {
      setSince(null)
      setSaid("")
      if (!isStepUpCancelled(e)) setFailure(errorCodeOf(e) ?? "UNKNOWN")
    } finally {
      setBusy(false)
    }
  }

  const timeOf = (r: AgentRunRobotOutcome) =>
    r.at ? formatAbsolute(r.at, { locale, timeZone, precision: "time" }) : (r.time ?? "—")
  const columns: ResponsiveTableColumn<AgentRunRobotOutcome>[] = [
    {
      id: "robot",
      header: l.columns.robot,
      cell: (r) => <span className="font-medium whitespace-nowrap">{r.robot}</span>,
      phoneCell: (r) => r.robot,
    },
    {
      id: "result",
      header: l.columns.result,
      cell: (r) => <InlineStatus status={tone[r.result]}>{l.results[r.result]}</InlineStatus>,
      phone: "trailing",
    },
    {
      id: "detail",
      header: l.columns.detail,
      cell: (r) => r.detail,
      // A failure's reason is the point of the row: it wraps, and on a phone it is a line of its own under the robot.
      wrap: true,
      className: "text-muted-foreground",
    },
    {
      id: "time",
      header: l.columns.time,
      cell: timeOf,
      align: "end",
      phone: "hidden",
      className: "text-muted-foreground tabular-nums",
    },
  ]

  const [stateTone, stateWord]: [Status, string] = retrying
    ? ["active", l.state.retrying]
    : failed
      ? ["danger", l.state.failed(failed)]
      : unverified
        ? ["warning", l.state.unverified(unverified)]
        : ["normal", l.state.ended]
  const Title = `h${headingLevel}` as "h2" | "h3"
  const listed = page.items.filter((r) => r.result === "failed")
  const ended = run
    ? run.endedAt
      ? l.ended(formatAbsolute(run.endedAt, { locale, timeZone, precision: "time" }), run.approvedBy)
      : run.ended
    : undefined
  const loaded = state !== "loading" && state !== "error" && state !== "forbidden"

  return (
    <div data-slot="agent-run-outcome" className={className}>
      <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
        <div className="flex flex-col gap-6">
          {run && (
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
              <div className="flex min-w-0 flex-col gap-1">
                <StatusEyebrow status={stateTone}>{stateWord}</StatusEyebrow>
                <Title className="text-base font-bold text-pretty">{run.goal}</Title>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Sparkles aria-hidden="true" className="size-4 shrink-0" />
                  <span>
                    {run.agent} · <Code>{run.id}</Code>
                    {ended ? ` · ${ended}` : null}
                  </span>
                </p>
              </div>
              {traceHref && (
                <Button asChild variant="secondary" size="sm">
                  <Link href={traceHref}>{l.trace}</Link>
                </Button>
              )}
            </div>
          )}

          <MetricGrid>
            <MetricCard
              label={l.metrics.succeeded}
              value={formatCount(n("succeeded"), { locale })}
              unit={l.of(total)}
              caption={l.captions.succeeded}
            />
            <MetricCard
              label={l.metrics.failed}
              value={formatCount(failed + retrying, { locale })}
              caption={retrying ? l.captions.retrying(retrying) : failed ? l.captions.failed : l.captions.noneFailed}
              status={failed ? "danger" : undefined}
            />
            <MetricCard
              label={l.metrics.unverified}
              value={formatCount(unverified, { locale })}
              caption={unverified ? l.captions.unverified : l.captions.allReplied}
              status={unverified ? "warning" : undefined}
            />
            <MetricCard
              label={l.metrics.skipped}
              value={formatCount(n("skipped"), { locale })}
              caption={l.captions.skipped}
            />
          </MetricGrid>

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

          <section aria-labelledby="outcome-robots" className="flex flex-col gap-3">
            <SectionHeader
              id="outcome-robots"
              as={headingLevel === 2 ? "h3" : "h4"}
              title={l.robots}
              count={total}
              description={failed ? l.retryHint(failed) : l.nothingToRetry}
              actions={
                onRetryFailed ? (
                  <AlertDialog>
                    {/* It moves robots: without the permission it stays in view, disabled, and says why. */}
                    <PermissionGate allowed={mayRetry} mode="disabled" reason={l.denied}>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="secondary" disabled={!failed || retrying > 0 || busy} loading={busy}>
                          <RotateCw aria-hidden="true" />
                          {l.retry(failed)}
                        </Button>
                      </AlertDialogTrigger>
                    </PermissionGate>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{l.confirmTitle(failed)}</AlertDialogTitle>
                        <AlertDialogDescription>{l.confirmBody}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <ul className="flex flex-col gap-1 text-sm">
                        {listed.map((r) => (
                          <li key={r.robot}>
                            <span className="font-medium">{r.robot}</span>{" "}
                            <span className="text-muted-foreground">· {r.detail}</span>
                          </li>
                        ))}
                        {failed > listed.length && (
                          <li className="text-muted-foreground">{l.more(failed - listed.length)}</li>
                        )}
                      </ul>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{l.notNow}</AlertDialogCancel>
                        <AlertDialogAction onClick={() => void retryFailed()}>{l.confirm}</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : undefined
              }
            />
            <p data-slot="agent-run-outcome-said" role="status" className="sr-only">
              {said}
            </p>
            <ResponsiveTable
              label={l.table}
              rows={page.items}
              columns={columns}
              rowKey={(r) => r.robot}
              empty={<EmptyState size="inline" icon={Sparkles} title={l.empty} description={l.emptyBody} />}
            />
            {loaded && page.total > query.limit && (
              <Pagination
                page={query.page - 1}
                pageSize={query.limit}
                total={page.total}
                onPageChange={(p) => onQueryChange({ ...query, page: p + 1 })}
                locale={locale}
              />
            )}
          </section>
        </div>
      </DataState>
    </div>
  )
}

// ---------- Sample data: docking hall 2 before the floor wash ----------

/** The sample run's facts. */
export const sampleAgentRunSummary: AgentRunSummary = {
  id: "run_8c3e",
  agent: "Fleet planner",
  goal: "Dock every robot in hall 2 before the floor wash",
  endedAt: "2026-11-26T22:46:00Z",
  approvedBy: "Kai Chen",
}

/** The sample run's robots, failures first. */
export const sampleAgentRunRobots: AgentRunRobotOutcome[] = [
  {
    robot: "AMR 07",
    result: "failed",
    detail: "Path to Dock 4 blocked: a pallet in aisle 6",
    at: "2026-11-26T22:41:00Z",
  },
  {
    robot: "Patrol dog 9E37",
    result: "failed",
    detail: "Refused the route: 9 % battery is under the route's reserve",
    at: "2026-11-26T22:40:00Z",
  },
  {
    robot: "AMR 12",
    result: "unverified",
    detail: "Command sent 22:40; no reply in 5 min. Last seen in aisle 3 at 22:39",
    at: "2026-11-26T22:40:00Z",
  },
  { robot: "Patrol dog 7F3A", result: "succeeded", detail: "Docked at Dock 2", at: "2026-11-26T22:43:00Z" },
  { robot: "Patrol dog 1715", result: "succeeded", detail: "Docked at Dock 2", at: "2026-11-26T22:44:00Z" },
  { robot: "Patrol dog DAA6", result: "succeeded", detail: "Docked at Dock 3", at: "2026-11-26T22:42:00Z" },
  { robot: "AMR 04", result: "succeeded", detail: "Docked at Dock 4", at: "2026-11-26T22:43:00Z" },
  { robot: "AMR 09", result: "succeeded", detail: "Docked at Dock 4", at: "2026-11-26T22:45:00Z" },
  { robot: "AMR 11", result: "succeeded", detail: "Docked at Dock 5", at: "2026-11-26T22:44:00Z" },
  { robot: "Patrol dog B812", result: "skipped", detail: "Already docked" },
  { robot: "AMR 15", result: "skipped", detail: "In maintenance; the agent leaves it alone" },
]

/** The sample run, its facts and its robots together, as the demo takes it. */
export const sampleAgentRunOutcome: AgentRunSummary & { robots: AgentRunRobotOutcome[] } = {
  ...sampleAgentRunSummary,
  robots: sampleAgentRunRobots,
}

/** The sample's retry: the pallet was moved, so AMR 07 docks; 9E37 still has too little charge. */
export async function sampleAgentRunRetry(robot: AgentRunRobotOutcome): Promise<AgentRunRobotOutcome> {
  await new Promise((r) => setTimeout(r, 1500))
  return robot.robot === "Patrol dog 9E37"
    ? {
        ...robot,
        result: "failed",
        detail: "Refused again: 9 % battery. Charge it first, then retry",
        at: "2026-11-26T22:52:00Z",
      }
    : { ...robot, result: "succeeded", detail: "Docked at Dock 4 on retry", at: "2026-11-26T22:52:00Z" }
}
