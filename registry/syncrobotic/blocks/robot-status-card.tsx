// @syncrobotic/robot-status-card v0.85.0 · update: npx shadcn add @syncrobotic/robot-status-card --overwrite
import { Battery, BatteryCharging, MapPin, Navigation, Wifi, WifiOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { InlineStatus, StatusEyebrow } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Avatar, AvatarFallback } from "@/registry/syncrobotic/ui/avatar"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Card } from "@/registry/syncrobotic/ui/card"
import { DescriptionList } from "@/registry/syncrobotic/ui/description-list"
import { Progress } from "@/registry/syncrobotic/ui/progress"

export type RobotStatus = {
  name: string
  state: { label: string } & (
    | { status: Status; tone?: never }
    /** @deprecated `tone`: use `status`, the kit's name for a state. Still works until the next minor release. */
    | { tone: Status; status?: never }
  )
  battery: number
  charging?: boolean
  online: boolean
  signal?: string
  location: string
  task?: { name: string; progress: number; eta: string }
}

/** The state's status; the deprecated `tone` still counts. */
const statusOf = (s: { status?: Status; tone?: Status }) => (s.status ?? s.tone) as Status

export const sampleRobotStatus: RobotStatus = {
  name: "Patrol dog 7F3A",
  state: { status: "active", label: "Patrolling" },
  battery: 72,
  online: true,
  signal: "Good",
  location: "North gate · 120 m from dock",
  task: { name: "Night patrol · Perimeter", progress: 64, eta: "14 min left" },
}

/**
 * One robot on a phone (state, battery, connection, location, current task, next actions) that never stops the robot
 * itself: the app's dock carries the emergency stop. State first, then the numbers that decide the next action, then
 * the actions.
 */
export function RobotStatusCard({
  robot = sampleRobotStatus,
  onOpenMap,
  onReturn,
  className,
}: {
  robot?: RobotStatus
  onOpenMap?: () => void
  onReturn?: () => void
  className?: string
}) {
  const low = robot.battery < 15
  const BatteryIcon = robot.charging ? BatteryCharging : Battery
  return (
    <Card className={cn("w-full max-w-sm", className)}>
      <div className="flex items-start gap-3">
        <Avatar shape="square" size="xl" aria-hidden="true">
          <AvatarFallback className="font-mono">{robot.name.slice(-4)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <StatusEyebrow status={statusOf(robot.state)}>{robot.state.label}</StatusEyebrow>
          <span className="truncate text-base font-bold">{robot.name}</span>
        </div>
      </div>

      {/* Two tiles side by side on a phone too: the card is phone-sized, and the two numbers are read together. */}
      <DescriptionList
        variant="tiles"
        columns={2}
        className="grid-cols-2"
        items={[
          {
            label: "Battery",
            // Low is a shape and a word in the warning colour; the number stays text.
            value: (
              <span className="flex flex-wrap items-center gap-2">
                <BatteryIcon aria-hidden="true" className="size-4" />
                {robot.battery} %{low && <InlineStatus status="warning">Low</InlineStatus>}
              </span>
            ),
          },
          {
            label: "Connection",
            value: (
              <span className={cn("flex items-center gap-2", !robot.online && "text-muted-foreground")}>
                {robot.online ? (
                  <Wifi aria-hidden="true" className="size-4" />
                ) : (
                  <WifiOff aria-hidden="true" className="size-4" />
                )}
                {robot.online ? (robot.signal ?? "Online") : "Offline"}
              </span>
            ),
          },
        ]}
      />

      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <MapPin aria-hidden="true" className="size-4 shrink-0" />
        {robot.location}
      </p>

      {robot.task && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{robot.task.name}</span>
            <span className="text-muted-foreground">{robot.task.eta}</span>
          </div>
          <Progress value={robot.task.progress} aria-label={`${robot.task.name}, ${robot.task.progress} %`} />
        </div>
      )}

      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={onReturn}>
          Return to dock
        </Button>
        <Button className="flex-1" onClick={onOpenMap}>
          <Navigation aria-hidden="true" /> Open map
        </Button>
      </div>
    </Card>
  )
}
