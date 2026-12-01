import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ListDetailContent, sampleActivity } from "@/registry/syncrobotic/blocks/list-detail"
import {
  MapWorkspaceContent,
  sampleMapAlarms,
  sampleMapRobots,
  sampleMapSite,
  sampleMapZones,
} from "@/registry/syncrobotic/blocks/map-workspace"
import {
  MissionScheduleContent,
  sampleMissionLanes,
  sampleScheduleWindows,
} from "@/registry/syncrobotic/blocks/mission-schedule"
import { sampleRobots } from "@/registry/syncrobotic/blocks/fleet-table"
import { StepUpCancelledError } from "@/registry/syncrobotic/hooks/use-step-up"
import * as zh from "@/registry/syncrobotic/lib/labels-zh-tw"
import { permissionsFrom } from "@/registry/syncrobotic/ui/permission-gate"

// The contract of map-workspace, list-detail and mission-schedule, as for the other Fleet operations blocks: they draw
// only their props, count from the server's `total`, word an error by its code, show a disabled action with its
// reason, stay silent on a cancelled step-up, and never put the stop behind a permission.
afterEach(cleanup)

const flush = () => act(async () => {})
const page = <T,>(items: T[], total: number) => ({ items, total })
const apiError = (code: string) => Object.assign(new Error("server words, never shown"), { error: { code } })
const rateLimited = { code: "RATE_LIMITED", message: "raw server message" }
const expectWordedByCode = () => {
  expect(screen.getByText(/Too many requests in a short time/)).toBeTruthy()
  expect(screen.getByText("Code: RATE_LIMITED")).toBeTruthy()
  expect(screen.queryByText("raw server message")).toBeNull()
}
const expectDisabledWithReason = (el: HTMLElement, reason: RegExp) => {
  expect(el.getAttribute("aria-disabled")).toBe("true")
  expect(screen.getAllByText(reason).length).toBeGreaterThan(0)
}

describe("MapWorkspaceContent", () => {
  const base = { site: sampleMapSite, robots: sampleMapRobots, zones: sampleMapZones, selectedId: "9C44" }
  const stop = { state: "ready" as const, onStop: () => {}, onRelease: () => {} }

  it("draws the selected robot from props, and keeps the stop for a viewer who may do nothing else", () => {
    render(
      <MapWorkspaceContent
        {...base}
        alarms={sampleMapAlarms}
        stop={stop}
        can={() => false}
        onPause={() => {}}
        onAcknowledge={() => {}}
      />,
    )
    expect(screen.getByRole("heading", { name: "Patrol dog 9C44" })).toBeTruthy()
    expect(screen.getAllByText("Needs attention").length).toBeGreaterThan(0)
    expectDisabledWithReason(screen.getByRole("button", { name: "Pause" }), /You need the robots:command permission/)
    expect(screen.getByRole("button", { name: /Emergency stop.*9C44/ })).toBeTruthy()
    // The alarm still shows; acknowledging it says what is missing instead of offering a button.
    expect(screen.getByText(/Acknowledging needs the alarms:acknowledge permission/)).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Acknowledge" })).toBeNull()
  })

  it("runs Pause as a promise: a cancelled step-up says nothing, a failure is worded by its code", async () => {
    const onPause = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("ROBOT_BUSY"))
    render(
      <MapWorkspaceContent {...base} onPause={onPause} labels={{ errors: { ROBOT_BUSY: "It is mid-manoeuvre." } }} />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Pause" }))
    await flush()
    expect(onPause).toHaveBeenCalledWith(expect.objectContaining({ id: "9C44" }))
    expect(screen.queryByRole("alert")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Pause" }))
    await flush()
    expect(screen.getByRole("alert").textContent).toBe("It is mid-manoeuvre.")
  })

  it("stamps a report once it lags, and says nothing while it is live", () => {
    const now = Date.parse("2026-11-29T06:00:00Z")
    const thresholds = { laggingAfterMs: 60_000, staleAfterMs: 300_000 }
    const robots = sampleMapRobots.map((r) => ({
      ...r,
      reportedAt: new Date(now - (r.id === "9C44" ? 600_000 : 5_000)).toISOString(),
    }))
    const { container, rerender } = render(
      <MapWorkspaceContent {...base} robots={robots} thresholds={thresholds} now={now} />,
    )
    expect(container.querySelector("[data-freshness='stale']")).toBeTruthy()
    rerender(<MapWorkspaceContent {...base} robots={robots} selectedId="7F3A" thresholds={thresholds} now={now} />)
    expect(container.querySelector("[data-slot='freshness-stamp']")).toBeNull()
  })

  it("words an error by its code; forbidden shows no robot and no stop", () => {
    const { rerender } = render(<MapWorkspaceContent {...base} stop={stop} state="error" error={rateLimited} />)
    expectWordedByCode()
    rerender(<MapWorkspaceContent {...base} stop={stop} state="forbidden" />)
    expect(screen.queryByRole("heading", { name: "Patrol dog 9C44" })).toBeNull()
    expect(screen.queryByRole("button", { name: /Emergency stop/ })).toBeNull()
    expect(screen.getAllByText("You do not have access to this").length).toBeGreaterThan(0)
  })

  it("lists the robots as text behind its Robots button, in the reader's language", () => {
    render(<MapWorkspaceContent {...base} labels={zh.mapWorkspaceLabels} />)
    fireEvent.click(screen.getByRole("button", { name: "機器人" }))
    const sheet = screen.getByRole("dialog")
    expect(within(sheet).getByRole("heading", { name: "這個場域的機器人" })).toBeTruthy()
    expect(within(sheet).getByText("7F3A")).toBeTruthy()
  })
})

describe("ListDetailContent", () => {
  const query = { page: 1, limit: 2 }

  it("pages from the server's total, and sends a search back to page 1", () => {
    const onQueryChange = vi.fn()
    render(
      <ListDetailContent
        page={page(sampleRobots.slice(0, 2), 30)}
        query={{ ...query, page: 3 }}
        onQueryChange={onQueryChange}
        searchDelay={0}
      />,
    )
    expect(screen.getByText("5–6 of 30")).toBeTruthy()
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter robots" }), { target: { value: "dock" } })
    expect(onQueryChange).toHaveBeenLastCalledWith({ page: 1, limit: 2, search: "dock" })
  })

  it("says no match from the server's total, never from the rows in hand", () => {
    render(<ListDetailContent page={page([], 0)} query={{ ...query, search: "zz" }} onQueryChange={() => {}} />)
    expect(screen.getByText("No robots match")).toBeTruthy()
    expect(screen.getByText(/Nothing matches “zz”/)).toBeTruthy()
  })

  it("disables Pause with the reason; a cancelled step-up says nothing; a failure is worded by its code", async () => {
    const robot = sampleRobots[0]!
    const props = { page: page([robot], 1), query, onQueryChange: () => {}, selectedId: robot.id }
    const { rerender } = render(
      <ListDetailContent
        {...props}
        onPause={() => {}}
        can={permissionsFrom(["robots:read"])}
        stop={{ onStop: () => {}, onRelease: () => {} }}
      />,
    )
    expectDisabledWithReason(screen.getByRole("button", { name: "Pause" }), /You need the robots:command permission/)
    expect(screen.getByRole("button", { name: /Emergency stop.*7F3A/ })).toBeTruthy()
    const onPause = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("ROBOT_BUSY"))
    rerender(
      <ListDetailContent {...props} onPause={onPause} labels={{ errors: { ROBOT_BUSY: "It is mid-manoeuvre." } }} />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Pause" }))
    await flush()
    expect(screen.queryByRole("alert")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Pause" }))
    await flush()
    expect(screen.getByRole("alert").textContent).toBe("It is mid-manoeuvre.")
  })

  it("words an error by its code, and forbidden hides the list", () => {
    const { rerender } = render(
      <ListDetailContent page={page([], 0)} query={query} onQueryChange={() => {}} state="error" error={rateLimited} />,
    )
    expectWordedByCode()
    rerender(
      <ListDetailContent page={page(sampleRobots, 8)} query={query} onQueryChange={() => {}} state="forbidden" />,
    )
    expect(screen.queryByText(sampleRobots[0]!.name)).toBeNull()
    expect(screen.getAllByText("You do not have access to this").length).toBeGreaterThan(0)
  })

  it("writes last seen and activity times through Intl in the reader's language", () => {
    const now = Date.parse("2026-11-17T06:30:00Z")
    const robot = { ...sampleRobots[0]!, lastSeenAt: new Date(now - 3 * 60_000).toISOString() }
    render(
      <ListDetailContent
        page={page([robot], 1)}
        query={query}
        onQueryChange={() => {}}
        selectedId={robot.id}
        activity={sampleActivity}
        now={now}
        locale="zh-TW"
        timeZone="Asia/Taipei"
        labels={zh.listDetailLabels}
      />,
    )
    expect(screen.getByText("3 分鐘前")).toBeTruthy()
    expect(screen.getByText("14:02")).toBeTruthy()
    expect(screen.getByRole("heading", { name: "最近動態" })).toBeTruthy()
  })
})

describe("MissionScheduleContent", () => {
  const query = { page: 1, limit: 2 }
  const window = sampleScheduleWindows.tonight
  const lanes = sampleMissionLanes.tonight

  it("places missions by their own times and writes them through Intl", () => {
    render(
      <MissionScheduleContent
        lanes={page(lanes, 4)}
        query={{ page: 1, limit: 20 }}
        onQueryChange={() => {}}
        window={window}
        now={null}
        timeZone="Asia/Taipei"
      />,
    )
    const lane = screen.getAllByRole("list", { name: "Patrol dog 1715 missions" }).at(-1)!
    const said = within(lane)
      .getAllByRole("listitem")
      .map((li) => li.querySelector(".sr-only")?.textContent)
    expect(said).toEqual([
      "Car park, Done, 18:30–20:30",
      "Car park, Running, 22:00–00:00",
      "Car park, Planned, 03:00–05:00",
    ])
    expect(screen.getByText("Patrol dog 9E37, Loading bay at 00:00 cannot run as planned")).toBeTruthy()
  })

  it("pages robots from the server's total, and sends a new period back to page 1", () => {
    const onQueryChange = vi.fn()
    const onPeriodChange = vi.fn()
    const periods = [
      { value: "tonight", label: "Tonight" },
      { value: "tomorrow", label: "Tomorrow night" },
    ]
    render(
      <MissionScheduleContent
        lanes={page(lanes.slice(0, 2), 9)}
        query={{ ...query, page: 2 }}
        onQueryChange={onQueryChange}
        window={window}
        periods={periods}
        period="tonight"
        onPeriodChange={onPeriodChange}
        timeZone="Asia/Taipei"
      />,
    )
    expect(screen.getByText("3–4 of 9")).toBeTruthy()
    fireEvent.click(screen.getByRole("radio", { name: "Tomorrow night" }))
    expect(onPeriodChange).toHaveBeenCalledWith("tomorrow")
    expect(onQueryChange).toHaveBeenLastCalledWith({ page: 1, limit: 2 })
  })

  it("disables Schedule with the reason; a cancelled step-up says nothing; a failure is worded by its code", async () => {
    const props = { lanes: page(lanes, 4), query, onQueryChange: () => {}, window, timeZone: "Asia/Taipei" }
    const { rerender } = render(<MissionScheduleContent {...props} can={() => false} onSchedule={() => {}} />)
    expectDisabledWithReason(
      screen.getByRole("button", { name: "Schedule mission" }),
      /You need the missions:write permission/,
    )
    const onSchedule = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("SITE_LOCKED"))
    rerender(
      <MissionScheduleContent
        {...props}
        onSchedule={onSchedule}
        labels={{ errors: { SITE_LOCKED: "The site is locked tonight." } }}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Schedule mission" }))
    await flush()
    expect(screen.queryByText("The site is locked tonight.")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Schedule mission" }))
    await flush()
    expect(screen.getByText("The site is locked tonight.")).toBeTruthy()
  })

  it("words an error by its code, and forbidden hides the lanes", () => {
    const props = { query, onQueryChange: () => {}, window, timeZone: "Asia/Taipei" }
    const { rerender } = render(
      <MissionScheduleContent {...props} lanes={page([], 0)} state="error" error={rateLimited} />,
    )
    expectWordedByCode()
    rerender(<MissionScheduleContent {...props} lanes={page(lanes, 4)} state="forbidden" />)
    expect(screen.queryByText("Patrol dog 7F3A")).toBeNull()
  })

  it("writes its words and times in the reader's language", () => {
    render(
      <MissionScheduleContent
        lanes={page(lanes, 4)}
        query={query}
        onQueryChange={() => {}}
        window={window}
        now={null}
        locale="zh-TW"
        timeZone="Asia/Taipei"
        labels={zh.missionScheduleLabels}
      />,
    )
    expect(screen.getByText("18:00 至 06:00")).toBeTruthy()
    expect(screen.getAllByText("無法照計畫執行").length).toBeGreaterThan(0)
  })
})
