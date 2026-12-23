// @syncrobotic/card-site v0.85.0 · update: npx shadcn add @syncrobotic/card-site --overwrite
import { ChevronRight, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { StatusEyebrow } from "@/registry/syncrobotic/shell/status-eyebrow"
import { StatusGlyph, type Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Card } from "@/registry/syncrobotic/ui/card"
import { DescriptionList } from "@/registry/syncrobotic/ui/description-list"

export type Site = {
  name: string
  address: string
  state: { label: string } & (
    | { status: Status; tone?: never }
    /** @deprecated `tone`: use `status`, the kit's name for a state. Still works until the next minor release. */
    | { tone: Status; status?: never }
  )
  robots: { active: number; total: number }
  missionsToday: number
  /** What needs someone, in words. Empty when all is well. */
  attention?: string
  href: string
}

/** The state's status; the deprecated `tone` still counts. */
const statusOf = (s: { status?: Status; tone?: Status }) => (s.status ?? s.tone) as Status

export const sampleSites: Site[] = [
  {
    name: "Taipei HQ",
    address: "Neihu District, Taipei",
    state: { status: "normal", label: "All normal" },
    robots: { active: 9, total: 10 },
    missionsToday: 64,
    href: "#taipei",
  },
  {
    name: "Taoyuan plant",
    address: "Guishan District, Taoyuan",
    state: { status: "warning", label: "Needs attention" },
    robots: { active: 5, total: 7 },
    missionsToday: 38,
    attention: "9E37 battery at 14 %, dock blocked",
    href: "#taoyuan",
  },
  {
    name: "Hsinchu lab",
    address: "East District, Hsinchu",
    state: { status: "offline", label: "Closed until 08:00" },
    robots: { active: 0, total: 4 },
    missionsToday: 0,
    href: "#hsinchu",
  },
]

/**
 * Sites to pick from: each card one link, state first, robots and missions, and what needs someone in words. A calm
 * site is grey; only the site with a problem carries colour.
 */
export function CardSite({ sites = sampleSites, className }: { sites?: Site[]; className?: string }) {
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 md:grid-cols-3", className)}>
      {sites.map((s) => (
        <li key={s.name} className="flex">
          <Card className="relative flex-1 press gap-4 hover:ring-muted-foreground has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <StatusEyebrow status={statusOf(s.state)}>{s.state.label}</StatusEyebrow>
                <h3 className="truncate text-base font-bold">
                  {/* The whole card is the link's target; the name is its text. */}
                  {/* focus-ring: the whole card draws the ring (has-[a:focus-visible] on Card), since the link covers it. */}
                  <a
                    data-slot="card-site-link"
                    href={s.href}
                    className="outline-none after:absolute after:inset-0 after:rounded-[inherit]"
                  >
                    {s.name}
                  </a>
                </h3>
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin aria-hidden="true" className="size-4 shrink-0" />
                  <span className="truncate">{s.address}</span>
                </span>
              </div>
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
            </div>
            {/* The two numbers people compare sites by, side by side at every width. */}
            <DescriptionList
              variant="tiles"
              columns={2}
              className="grid-cols-2"
              items={[
                {
                  label: "Robots active",
                  value: (
                    <>
                      {s.robots.active} <span className="text-muted-foreground">of {s.robots.total}</span>
                    </>
                  ),
                },
                { label: "Missions today", value: s.missionsToday },
              ]}
            />
            {/* What needs someone is in ink, after the state's shape; the colour is the shape's and the state word's above. */}
            {s.attention ? (
              <p className="flex items-center gap-2 text-sm">
                <StatusGlyph status={statusOf(s.state)} />
                {s.attention}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Nothing needs you.</p>
            )}
          </Card>
        </li>
      ))}
    </ul>
  )
}
