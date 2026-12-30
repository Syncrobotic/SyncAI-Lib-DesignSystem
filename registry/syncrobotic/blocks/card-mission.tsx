// @syncrobotic/card-mission v0.85.0 · update: npx shadcn add @syncrobotic/card-mission --overwrite
"use client"

import { Bot, Clock, Route, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { StatusEyebrow } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Alert, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Card } from "@/registry/syncrobotic/ui/card"
import { Progress } from "@/registry/syncrobotic/ui/progress"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"

export type Mission = {
  name: string
  route: string
  robot: string
  state: { label: string } & (
    | { status: Status; tone?: never }
    /** @deprecated `tone`: use `status`, the kit's name for a state. Still works until the next minor release. */
    | { tone: Status; status?: never }
  )
  /** Checkpoints passed and in total. */
  checkpoints: { done: number; total: number }
  time: string
  /** Blocked missions say why. */
  reason?: string
}

/** The state's status; the deprecated `tone` still counts. */
const statusOf = (s: { status?: Status; tone?: Status }) => (s.status ?? s.tone) as Status

export const sampleMissions: Mission[] = [
  {
    name: "Night patrol",
    route: "Perimeter, 12 checkpoints",
    robot: "Patrol dog 7F3A",
    state: { status: "active", label: "Running" },
    checkpoints: { done: 7, total: 12 },
    time: "14 min left",
  },
  {
    name: "Loading bay sweep",
    route: "Bay A to C, 6 checkpoints",
    robot: "Patrol dog 9E37",
    state: { status: "warning", label: "Paused" },
    checkpoints: { done: 2, total: 6 },
    time: "Paused 6 min ago",
    reason: "Door C3 closed. Open it or skip the checkpoint.",
  },
]

/**
 * A mission's state, route, robot and progress, with the next action; a paused one says why and offers the fix. A
 * running mission shows blue progress, the only in-progress colour; the fix is the paused one's one primary action.
 */
export function CardMission({ missions = sampleMissions, className }: { missions?: Mission[]; className?: string }) {
  return (
    <div className={cn("grid gap-4 md:grid-cols-2", className)}>
      {missions.map((m) => {
        const pct = Math.round((m.checkpoints.done / m.checkpoints.total) * 100)
        const paused = !!m.reason
        return (
          <Card key={m.name} className="gap-4">
            <div className="flex flex-col gap-1">
              <StatusEyebrow status={statusOf(m.state)}>{m.state.label}</StatusEyebrow>
              <h3 className="text-base font-bold">{m.name}</h3>
            </div>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Route aria-hidden="true" className="size-4 shrink-0" />
                {m.route}
              </li>
              <li className="flex items-center gap-2">
                <Bot aria-hidden="true" className="size-4 shrink-0" />
                {m.robot}
              </li>
            </ul>
            <div className="flex flex-col gap-2">
              {/* Both halves at 14 px on one line, so their baselines meet; the clock is centred on its own words. */}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
                <span className="font-medium tabular-nums">
                  {m.checkpoints.done} of {m.checkpoints.total} checkpoints
                </span>
                <span className="flex items-center gap-2 text-muted-foreground tabular-nums">
                  <Clock aria-hidden="true" className="size-4 shrink-0" />
                  {m.time}
                </span>
              </div>
              <Progress value={pct} tone={paused ? "neutral" : "info"} aria-label={`${m.name} progress`} />
            </div>
            {/* Why it is blocked, as the system's warning note: the icon carries the colour, the words stay in ink. */}
            {/* Folds shut when the block clears, so the actions below slide up instead of jumping (an enter has an exit). The
                card's 16 px gap is inside, so a shut note takes no space. */}
            <Reveal open={!!m.reason} className="-mt-4">
              {m.reason && (
                <div className="pt-4">
                  <Alert tone="warning">
                    <TriangleAlert aria-hidden="true" />
                    <AlertTitle>{m.reason}</AlertTitle>
                  </Alert>
                </div>
              )}
            </Reveal>
            {/* One action set per card, at the finger's 44 px: the next step as the primary (a paused mission's fix) or none,
                then Open map in the same secondary style on every card. */}
            <div className="flex flex-wrap gap-2">
              {paused && <Button>Skip checkpoint</Button>}
              <Button variant="secondary">Open map</Button>
              {!paused && <Button variant="ghost">Pause</Button>}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
