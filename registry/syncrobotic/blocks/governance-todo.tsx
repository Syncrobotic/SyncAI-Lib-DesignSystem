// @syncrobotic/governance-todo v0.85.0 · update: npx shadcn add @syncrobotic/governance-todo --overwrite
"use client"

import * as React from "react"
import { usePresenceList } from "@/registry/syncrobotic/hooks/use-presence"
import { CircleCheck } from "lucide-react"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Button } from "@/registry/syncrobotic/ui/button"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { SegmentedControl, SegmentedControlItem } from "@/registry/syncrobotic/ui/segmented-control"
import { Separator } from "@/registry/syncrobotic/ui/separator"

// What needs a maintainer or the compliance reviewer, most blocking first, read-only for viewers; GovernanceTodoContent
// drops the sample frame for your own shell.

export type Todo = {
  id: string
  who: "Maintainer" | "Compliance"
  dataset: string
  what: string
  state: { label: string } & (
    | { status: Status; tone?: never }
    /** @deprecated `tone`: use `status`, the kit's name for a state. Still works until the next minor release. */
    | { tone: Status; status?: never }
  )
  action: string
}

/** The state's status; the deprecated `tone` still counts. */
const statusOf = (s: { status?: Status; tone?: Status }) => (s.status ?? s.tone) as Status

export const sampleTodos: Todo[] = [
  {
    id: "t1",
    who: "Compliance",
    dataset: "faces/site-a@v1",
    what: "Customer contract expires in 12 days",
    state: { status: "danger", label: "Blocks release" },
    action: "Review",
  },
  {
    id: "t2",
    who: "Compliance",
    dataset: "people/night-parking@v3",
    what: "Consent for site B not recorded",
    state: { status: "warning", label: "Items held back" },
    action: "Record consent",
  },
  {
    id: "t3",
    who: "Maintainer",
    dataset: "lidar/warehouse@v1",
    what: "Validation split has 0 items",
    state: { status: "warning", label: "Release check fails" },
    action: "Rebuild splits",
  },
  {
    id: "t4",
    who: "Maintainer",
    dataset: "depth/indoor@v2",
    what: "Card owner left the team",
    state: { status: "offline", label: "No owner" },
    action: "Assign owner",
  },
]

export type GovernanceTodoProps = {
  todos?: Todo[]
  /** No row actions, for people who only read the list (the work is done elsewhere: a pipeline, a pull request). Rows keep their layout. */
  readOnly?: boolean
  /**
   * The app owns completion: a row's action calls this with its id, and the row leaves when `todos` drops it.
   * Without it, the block hides a done row itself.
   */
  onDone?: (id: string) => void
}

/** The to-do without a frame: put it in your own shell (top-bar-shell, app-shell). */
export function GovernanceTodoContent({ todos = sampleTodos, readOnly, onDone }: GovernanceTodoProps) {
  const [who, setWho] = React.useState<"all" | Todo["who"]>("all")
  const [done, setDone] = React.useState<string[]>([])
  const open = onDone ? todos : todos.filter((t) => !done.includes(t.id))
  const shown = open.filter((t) => who === "all" || t.who === who)
  // Slices that cover the to-do, one always on: a SegmentedControl, each count after its word (compact, as on a tab).
  const count = (w: "all" | Todo["who"]) =>
    formatCount(open.filter((t) => w === "all" || t.who === w).length, { compact: true })

  // A finished task fades out where it was, rather than the list jumping under the pointer.
  const { rendered, done: finish } = usePresenceList(shown, (t) => t.id)

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        value={who}
        onValueChange={(v) => v && setWho(v as typeof who)}
        aria-label="Owner"
        className="sm:w-auto sm:self-start"
      >
        <SegmentedControlItem value="all">All {count("all")}</SegmentedControlItem>
        <SegmentedControlItem value="Maintainer">Maintainers {count("Maintainer")}</SegmentedControlItem>
        <SegmentedControlItem value="Compliance">Compliance {count("Compliance")}</SegmentedControlItem>
      </SegmentedControl>

      {rendered.length === 0 ? (
        <EmptyState
          icon={CircleCheck}
          title="Nothing to do"
          description="Every dataset is ready for the releases it is meant for."
        />
      ) : (
        <ul aria-label="To-do" className="flex flex-col rounded-md bg-card ring-1 ring-border">
          {rendered.map(({ item: t, leaving }, i) => (
            <li
              key={t.id}
              aria-hidden={leaving || undefined}
              className={leaving ? "animate-disappear" : "animate-appear"}
              onAnimationEnd={(e) => leaving && e.target === e.currentTarget && finish(t.id)}
            >
              {i > 0 && <Separator />}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
                  <span className="text-sm font-medium">{t.what}</span>
                  <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-mono">{t.dataset}</span> · {t.who}
                  </span>
                </div>
                <InlineStatus status={statusOf(t.state)}>{t.state.label}</InlineStatus>
                {!readOnly && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => (onDone ? onDone(t.id) : setDone((d) => [...d, t.id]))}
                  >
                    {t.action}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
