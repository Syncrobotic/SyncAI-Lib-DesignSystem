// @syncrobotic/stats-meters v0.64.0 · update: npx shadcn add @syncrobotic/stats-meters --overwrite
import { cn } from "@/lib/utils"
import { Card } from "@/registry/syncrobotic/ui/card"
import { Meter } from "@/registry/syncrobotic/ui/meter"
import { MetricGrid } from "@/registry/syncrobotic/ui/metric-card"

export type LevelStat = {
  label: string
  value: number
  max?: number
  unit?: string
  /** Warning from here; danger from critical. */
  low?: number
  critical?: number
  higherIsWorse?: boolean
  caption: string
}

// Sample data: levels across the fleet now. Storage is past its warning line, so it is the one with colour.
export const sampleLevels: LevelStat[] = [
  { label: "Fleet battery, average", value: 71, low: 15, caption: "Lowest: 9E37 at 14 %" },
  {
    label: "Charging bays in use",
    value: 5,
    max: 8,
    unit: "of 8",
    higherIsWorse: true,
    low: 7,
    critical: 8,
    caption: "3 free at Dock 1 and 2",
  },
  {
    label: "Recorder storage used",
    value: 84,
    higherIsWorse: true,
    low: 80,
    critical: 95,
    caption: "Clears at 02:00 after upload",
  },
  {
    label: "Robots with good signal",
    value: 12,
    max: 14,
    unit: "of 14",
    low: 10,
    critical: 7,
    caption: "2 weak at the car park",
  },
]

/** Levels in a fixed range, one per card: a bar for how full, the number for exactly, colour only past a line. */
export function StatsMeters({ stats = sampleLevels, className }: { stats?: LevelStat[]; className?: string }) {
  return (
    // One per row in a narrow column, where a bar and its label need the width; two across from 36 rem, four from 48 rem.
    <MetricGrid className={cn("grid-cols-1 @xl:grid-cols-2", className)}>
      {stats.map((s) => (
        <Card key={s.label} className="gap-3">
          <Meter
            label={s.label}
            value={s.value}
            max={s.max}
            unit={s.unit}
            low={s.low}
            critical={s.critical}
            higherIsWorse={s.higherIsWorse}
          />
          <span className="text-xs text-muted-foreground">{s.caption}</span>
        </Card>
      ))}
    </MetricGrid>
  )
}
