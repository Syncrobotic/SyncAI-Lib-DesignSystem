import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ConsoleOverviewContent, sampleConsoleAlarms } from "@/registry/syncrobotic/blocks/console-overview"
import { EventLogContent, sampleEvents } from "@/registry/syncrobotic/blocks/event-log"
import {
  IncidentDetailContent,
  sampleIncident,
  sampleIncidentUpdates,
} from "@/registry/syncrobotic/blocks/incident-detail"
import { IncidentQueueContent, sampleIncidents } from "@/registry/syncrobotic/blocks/incident-queue"
import { MaintenanceDueContent, sampleDue } from "@/registry/syncrobotic/blocks/maintenance-due"
import { MaintenanceWorkOrderContent, sampleWorkOrder } from "@/registry/syncrobotic/blocks/maintenance-work-order"
import {
  RolloutOverviewContent,
  sampleRollout,
  sampleRolloutGates,
  sampleRolloutRobots,
} from "@/registry/syncrobotic/blocks/rollout-overview"
import { RolloutPlanContent, sampleRolloutPlan } from "@/registry/syncrobotic/blocks/rollout-plan"
import { sampleRobots } from "@/registry/syncrobotic/blocks/fleet-table"
import { StepUpCancelledError } from "@/registry/syncrobotic/hooks/use-step-up"
import * as zh from "@/registry/syncrobotic/lib/labels-zh-tw"
import { permissionsFrom } from "@/registry/syncrobotic/ui/permission-gate"

// The Fleet operations blocks' contract: they draw only what their props give them. Counts come from the server's
// `total`, an error is worded by its code, a viewer without the permission sees the action disabled with the reason,
// a new query goes back to page 1, and a cancelled step-up says nothing.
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

describe("IncidentQueueContent", () => {
  const query = { page: 1, limit: 2 }
  const open = sampleIncidents.slice(0, 2)

  it("counts and pages from the server's total and counts", () => {
    render(<IncidentQueueContent page={page(open, 41)} query={query} onQueryChange={() => {}} counts={{ open: 41 }} />)
    expect(screen.getByRole("radio", { name: "Open 41" })).toBeTruthy()
    // No count from the server: no number, never one counted from the rows.
    expect(screen.getByRole("radio", { name: "Resolved" })).toBeTruthy()
    expect(screen.getByText("1–2 of 41")).toBeTruthy()
  })

  it("sends a new tab back to page 1", () => {
    const onQueryChange = vi.fn()
    const onTabChange = vi.fn()
    render(
      <IncidentQueueContent
        page={page(open, 41)}
        query={{ ...query, page: 3 }}
        onQueryChange={onQueryChange}
        onTabChange={onTabChange}
      />,
    )
    fireEvent.click(screen.getByRole("radio", { name: "Resolved" }))
    expect(onTabChange).toHaveBeenCalledWith("resolved")
    expect(onQueryChange).toHaveBeenLastCalledWith({ page: 1, limit: 2 })
  })

  it("words an error by its code, and forbidden hides the queue", () => {
    const { rerender } = render(
      <IncidentQueueContent
        page={page([], 0)}
        query={query}
        onQueryChange={() => {}}
        state="error"
        error={rateLimited}
      />,
    )
    expectWordedByCode()
    rerender(<IncidentQueueContent page={page(open, 2)} query={query} onQueryChange={() => {}} state="forbidden" />)
    expect(screen.queryByText(open[0]!.title)).toBeNull()
    expect(screen.getAllByText("You do not have access to this").length).toBeGreaterThan(0)
  })

  it("disables Take with the reason for a viewer without incidents:write", () => {
    const onTake = vi.fn()
    render(
      <IncidentQueueContent
        page={page(open, 2)}
        query={query}
        onQueryChange={() => {}}
        can={permissionsFrom(["incidents:read"])}
        onTake={onTake}
      />,
    )
    const take = screen.getAllByRole("button", { name: "Take IN-2043" })[0]!
    expectDisabledWithReason(take, /You need the incidents:write permission/)
    fireEvent.click(take)
    expect(onTake).not.toHaveBeenCalled()
  })

  it("words a failed Take by its code; a cancelled step-up says nothing", async () => {
    const onTake = vi
      .fn()
      .mockRejectedValueOnce(apiError("ALREADY_TAKEN"))
      .mockRejectedValueOnce(new StepUpCancelledError())
    render(
      <IncidentQueueContent
        page={page(open, 2)}
        query={query}
        onQueryChange={() => {}}
        onTake={onTake}
        labels={{ errors: { ALREADY_TAKEN: "Someone took it first." } }}
      />,
    )
    fireEvent.click(screen.getAllByRole("button", { name: "Take IN-2043" })[0]!)
    await flush()
    expect(screen.getByText("Someone took it first.")).toBeTruthy()
    fireEvent.click(screen.getAllByRole("button", { name: "Take IN-2043" })[0]!)
    await flush()
    // The alert folds shut keeping its words, out of reach.
    expect(screen.getByText("Someone took it first.").closest("[data-slot=reveal]")?.getAttribute("data-state")).toBe(
      "closed",
    )
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("writes the open time from openedAt in the reader's language", () => {
    const now = Date.parse("2026-11-27T06:00:00Z")
    const at = { ...open[0]!, openedAt: new Date(now - 38 * 60_000).toISOString() }
    render(
      <IncidentQueueContent
        page={page([at], 1)}
        query={query}
        onQueryChange={() => {}}
        now={now}
        locale="zh-TW"
        labels={zh.incidentQueueLabels}
      />,
    )
    expect(screen.getByText("38 分鐘")).toBeTruthy()
    expect(screen.getByRole("radio", { name: "處理中" })).toBeTruthy()
  })
})

describe("IncidentDetailContent", () => {
  const updates = page(sampleIncidentUpdates, 3)

  it("posts the update with the state it moves to", async () => {
    const onPost = vi.fn(() => Promise.resolve())
    render(
      <IncidentDetailContent
        incident={sampleIncident}
        updates={updates}
        onPost={onPost}
        now={Date.parse("2026-11-17T14:24:00Z")}
      />,
    )
    const post = screen.getByRole("button", { name: "Post update" })
    expect((post as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText("Write what changed first.")).toBeTruthy()
    fireEvent.change(screen.getByRole("textbox", { name: "Post an update" }), { target: { value: "Door open again." } })
    fireEvent.click(post)
    await flush()
    expect(onPost).toHaveBeenCalledWith({ text: "Door open again.", state: "investigating" })
    expect((screen.getByRole("textbox", { name: "Post an update" }) as HTMLTextAreaElement).value).toBe("")
  })

  it("disables Post with the reason for a viewer without incidents:write", () => {
    const onPost = vi.fn(() => Promise.resolve())
    render(<IncidentDetailContent incident={sampleIncident} updates={updates} onPost={onPost} can={() => false} />)
    expectDisabledWithReason(
      screen.getByRole("button", { name: "Post update" }),
      /You need the incidents:write permission/,
    )
  })

  it("keeps the text after a cancelled step-up, and words a failure by its code", async () => {
    const onPost = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("INCIDENT_CLOSED"))
    render(
      <IncidentDetailContent
        incident={sampleIncident}
        updates={updates}
        onPost={onPost}
        labels={{ errors: { INCIDENT_CLOSED: "This incident is closed." } }}
      />,
    )
    fireEvent.change(screen.getByRole("textbox", { name: "Post an update" }), { target: { value: "Note" } })
    fireEvent.click(screen.getByRole("button", { name: "Post update" }))
    await flush()
    expect(screen.queryByRole("alert")).toBeNull()
    expect((screen.getByRole("textbox", { name: "Post an update" }) as HTMLTextAreaElement).value).toBe("Note")
    fireEvent.click(screen.getByRole("button", { name: "Post update" }))
    await flush()
    expect(screen.getByRole("alert").textContent).toBe("This incident is closed.")
  })

  it("offers older updates from the server's total, and words an error by its code", () => {
    const onLoadOlder = vi.fn()
    const { rerender } = render(
      <IncidentDetailContent
        incident={sampleIncident}
        updates={page(sampleIncidentUpdates, 12)}
        onLoadOlder={onLoadOlder}
      />,
    )
    expect(screen.getByText(/3 of 12/)).toBeTruthy()
    rerender(<IncidentDetailContent incident={null} updates={page([], 0)} state="error" error={rateLimited} />)
    expectWordedByCode()
  })
})

describe("MaintenanceDueContent", () => {
  const query = { page: 1, limit: 2 }

  it("says the counts and pages from the server, never the rows in hand", () => {
    render(
      <MaintenanceDueContent
        page={page(sampleDue.slice(0, 2), 30)}
        query={query}
        onQueryChange={() => {}}
        counts={{ overdue: 7, dueSoon: 9 }}
      />,
    )
    expect(screen.getByText("7 overdue · 9 due this week")).toBeTruthy()
    expect(screen.getByText("1–2 of 30")).toBeTruthy()
  })

  it("disables Book with the reason, and a failure is worded by its code", async () => {
    const { rerender } = render(
      <MaintenanceDueContent
        page={page(sampleDue.slice(0, 1), 1)}
        query={query}
        onQueryChange={() => {}}
        can={() => false}
        onBook={() => Promise.resolve()}
      />,
    )
    expectDisabledWithReason(
      screen.getAllByRole("button", { name: "Book service for Patrol dog 9E37" })[0]!,
      /You need the maintenance:write permission/,
    )
    const onBook = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("SLOT_TAKEN"))
    rerender(
      <MaintenanceDueContent
        page={page(sampleDue.slice(0, 1), 1)}
        query={query}
        onQueryChange={() => {}}
        onBook={onBook}
        labels={{ errors: { SLOT_TAKEN: "That slot is gone." } }}
      />,
    )
    fireEvent.click(screen.getAllByRole("button", { name: "Book service for Patrol dog 9E37" })[0]!)
    await flush()
    expect(screen.queryByRole("alert")).toBeNull()
    fireEvent.click(screen.getAllByRole("button", { name: "Book service for Patrol dog 9E37" })[0]!)
    await flush()
    expect(screen.getByRole("alert").textContent).toBe("That slot is gone.")
  })

  it("words an error by its code, and forbidden hides the rows", () => {
    const { rerender } = render(
      <MaintenanceDueContent
        page={page([], 0)}
        query={query}
        onQueryChange={() => {}}
        state="error"
        error={rateLimited}
      />,
    )
    expectWordedByCode()
    rerender(
      <MaintenanceDueContent
        page={page(sampleDue, 4)}
        query={query}
        onQueryChange={() => {}}
        counts={{ overdue: 1, dueSoon: 1 }}
        state="forbidden"
      />,
    )
    expect(screen.queryByText("Patrol dog 9E37")).toBeNull()
    expect(screen.queryByText(/overdue ·/)).toBeNull()
  })
})

describe("MaintenanceWorkOrderContent", () => {
  it("keeps sign-off disabled with the steps left, and puts a step back when its save fails", async () => {
    const onStepChange = vi.fn().mockRejectedValueOnce(apiError("LOCKED"))
    render(
      <MaintenanceWorkOrderContent
        order={sampleWorkOrder}
        onStepChange={onStepChange}
        onSignOff={() => Promise.resolve()}
        labels={{ errors: { LOCKED: "Locked by another bench." } }}
      />,
    )
    expect((screen.getByRole("button", { name: "Sign off and return to service" }) as HTMLButtonElement).disabled).toBe(
      true,
    )
    expect(screen.getByText("2 steps left before sign-off.")).toBeTruthy()
    const step = screen.getByRole("checkbox", { name: /Grease hip and knee joints/ })
    fireEvent.click(step)
    await flush()
    expect(onStepChange).toHaveBeenCalledWith(expect.objectContaining({ id: "s4" }), true)
    expect(step.getAttribute("aria-checked")).toBe("false")
    expect(screen.getByRole("alert").textContent).toBe("Locked by another bench.")
  })

  it("reads as it stands without maintenance:write, sign-off disabled with the reason", () => {
    const done = { ...sampleWorkOrder, steps: sampleWorkOrder.steps.map((s) => ({ ...s, done: true })) }
    render(
      <MaintenanceWorkOrderContent
        order={done}
        onStepChange={() => Promise.resolve()}
        onSignOff={() => Promise.resolve()}
        can={() => false}
      />,
    )
    expect(screen.getByText(/View only/)).toBeTruthy()
    expectDisabledWithReason(
      screen.getByRole("button", { name: "Sign off and return to service" }),
      /You need the maintenance:write permission/,
    )
  })

  it("says nothing on a cancelled step-up, and words an error by its code", async () => {
    const done = { ...sampleWorkOrder, steps: sampleWorkOrder.steps.map((s) => ({ ...s, done: true })) }
    const onSignOff = vi.fn().mockRejectedValueOnce(new StepUpCancelledError())
    const { rerender } = render(<MaintenanceWorkOrderContent order={done} onSignOff={onSignOff} />)
    fireEvent.click(screen.getByRole("button", { name: "Sign off and return to service" }))
    await flush()
    expect(onSignOff).toHaveBeenCalledOnce()
    expect(screen.queryByRole("alert")).toBeNull()
    rerender(<MaintenanceWorkOrderContent order={null} state="error" error={rateLimited} />)
    expectWordedByCode()
  })
})

describe("RolloutOverviewContent", () => {
  const query = { page: 1, limit: 2 }
  const robots = page(sampleRolloutRobots.slice(0, 2), 28)

  it("counts the stage's robots from the server's total", () => {
    render(
      <RolloutOverviewContent
        rollout={sampleRollout}
        gates={sampleRolloutGates}
        robots={robots}
        query={query}
        onQueryChange={() => {}}
      />,
    )
    expect(screen.getByText("28")).toBeTruthy()
    expect(screen.getByText("1–2 of 28")).toBeTruthy()
    expect(screen.getByText("25 of 56 robots updated · 1 failed")).toBeTruthy()
  })

  it("keeps passing gates grey and colours a failing one", () => {
    const gates = [{ ...sampleRolloutGates[0]!, ok: false }, sampleRolloutGates[1]!]
    const { container } = render(
      <RolloutOverviewContent
        rollout={sampleRollout}
        gates={gates}
        robots={robots}
        query={query}
        onQueryChange={() => {}}
      />,
    )
    const coloured = [...container.querySelectorAll("li [class*='text-danger'], li [class*='text-warning']")].map(
      (e) => e.textContent,
    )
    expect(coloured.join(" ")).toContain("Failing: at most 2 in this stage")
    expect(coloured.join(" ")).not.toContain("Passing")
  })

  it("disables pause with the reason; a cancelled step-up says nothing; a failure is worded by its code", async () => {
    const { rerender } = render(
      <RolloutOverviewContent
        rollout={sampleRollout}
        gates={[]}
        robots={robots}
        query={query}
        onQueryChange={() => {}}
        can={() => false}
        onPause={() => Promise.resolve()}
      />,
    )
    expectDisabledWithReason(
      screen.getByRole("button", { name: "Pause rollout" }),
      /You need the rollouts:write permission/,
    )
    const onPause = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("GATE_FAILED"))
    rerender(
      <RolloutOverviewContent
        rollout={sampleRollout}
        gates={[]}
        robots={robots}
        query={query}
        onQueryChange={() => {}}
        onPause={onPause}
        labels={{ errors: { GATE_FAILED: "A gate already paused it." } }}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Pause rollout" }))
    await flush()
    expect(screen.queryByRole("alert")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Pause rollout" }))
    await flush()
    expect(screen.getByRole("alert").textContent).toBe("A gate already paused it.")
  })

  it("words an error by its code", () => {
    render(
      <RolloutOverviewContent
        rollout={null}
        gates={[]}
        robots={page([], 0)}
        query={query}
        onQueryChange={() => {}}
        state="error"
        error={rateLimited}
      />,
    )
    expectWordedByCode()
  })
})

describe("RolloutPlanContent", () => {
  const props = {
    versions: [{ value: "2.4.1" }],
    windows: [{ value: "night", label: "Nights, 01:00–05:00" }],
    fleetSize: 200,
    onValueChange: () => {},
  }

  it("counts each stage's robots from the server's fleet size", () => {
    render(<RolloutPlanContent value={sampleRolloutPlan} {...props} />)
    expect(screen.getByText(/2\.4\.1 goes to 8 robots first, then 20, then 100, then 200/)).toBeTruthy()
  })

  it("keeps Start disabled while the stages shrink, and with the reason without rollouts:write", () => {
    const shrinking = {
      ...sampleRolloutPlan,
      stages: sampleRolloutPlan.stages.map((s, i) => (i === 1 ? { ...s, share: 2 } : s)),
    }
    const { rerender } = render(<RolloutPlanContent value={shrinking} {...props} onStart={() => Promise.resolve()} />)
    expect((screen.getByRole("button", { name: "Start rollout" }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByRole("alert").textContent).toMatch(/Each stage must reach more/)
    rerender(
      <RolloutPlanContent value={sampleRolloutPlan} {...props} onStart={() => Promise.resolve()} can={() => false} />,
    )
    expectDisabledWithReason(
      screen.getByRole("button", { name: "Start rollout" }),
      /You need the rollouts:write permission/,
    )
  })

  it("starts with the plan; a cancelled step-up says nothing; a failure is worded by its code", async () => {
    const onStart = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("VERSION_WITHDRAWN"))
    render(
      <RolloutPlanContent
        value={sampleRolloutPlan}
        {...props}
        onStart={onStart}
        labels={{ errors: { VERSION_WITHDRAWN: "That version was withdrawn." } }}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Start rollout" }))
    await flush()
    expect(onStart).toHaveBeenCalledWith(sampleRolloutPlan)
    expect(screen.queryByRole("alert")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Start rollout" }))
    await flush()
    expect(screen.getByRole("alert").textContent).toBe("That version was withdrawn.")
  })
})

describe("EventLogContent", () => {
  const query = { page: 2, limit: 3 }
  const filters = { range: "24h" as const }

  it("counts from the server's total", () => {
    render(
      <EventLogContent
        page={page(sampleEvents.slice(0, 3), 1204)}
        query={query}
        onQueryChange={() => {}}
        filters={filters}
        onFiltersChange={() => {}}
      />,
    )
    expect(screen.getByText("1,204 events")).toBeTruthy()
    expect(screen.getByText("4–6 of 1,204")).toBeTruthy()
  })

  it("sends a search, a range or a level back to page 1", () => {
    const onQueryChange = vi.fn()
    const onFiltersChange = vi.fn()
    render(
      <EventLogContent
        page={page(sampleEvents.slice(0, 3), 40)}
        query={query}
        onQueryChange={onQueryChange}
        filters={filters}
        onFiltersChange={onFiltersChange}
        searchDelay={0}
      />,
    )
    fireEvent.change(screen.getByRole("searchbox", { name: "Search events" }), { target: { value: "dock" } })
    expect(onQueryChange).toHaveBeenLastCalledWith({ page: 1, limit: 3, search: "dock" })
    onQueryChange.mockClear()
    fireEvent.click(screen.getByRole("radio", { name: "7 days" }))
    expect(onFiltersChange).toHaveBeenLastCalledWith({ range: "7d" })
    expect(onQueryChange).toHaveBeenLastCalledWith({ page: 1, limit: 3 })
  })

  it("words an error by its code, and forbidden hides the filters and the rows", () => {
    const { rerender } = render(
      <EventLogContent
        page={page([], 0)}
        query={query}
        onQueryChange={() => {}}
        filters={filters}
        onFiltersChange={() => {}}
        state="error"
        error={rateLimited}
      />,
    )
    expectWordedByCode()
    rerender(
      <EventLogContent
        page={page(sampleEvents, 7)}
        query={query}
        onQueryChange={() => {}}
        filters={filters}
        onFiltersChange={() => {}}
        state="forbidden"
      />,
    )
    expect(screen.queryByText(sampleEvents[0]!.message)).toBeNull()
  })

  it("disables Export with the reason; a cancelled step-up says nothing", async () => {
    const { rerender } = render(
      <EventLogContent
        page={page([], 0)}
        query={query}
        onQueryChange={() => {}}
        filters={filters}
        onFiltersChange={() => {}}
        can={() => false}
        onExport={() => Promise.resolve()}
      />,
    )
    expectDisabledWithReason(
      screen.getByRole("button", { name: "Export CSV" }),
      /You need the events:export permission/,
    )
    const onExport = vi.fn().mockRejectedValueOnce(new StepUpCancelledError())
    rerender(
      <EventLogContent
        page={page([], 0)}
        query={query}
        onQueryChange={() => {}}
        filters={filters}
        onFiltersChange={() => {}}
        onExport={onExport}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Export CSV" }))
    await flush()
    expect(onExport).toHaveBeenCalledOnce()
    expect(screen.queryByRole("alert")).toBeNull()
  })
})

describe("ConsoleOverviewContent", () => {
  const fleet = {
    page: page(sampleRobots.slice(0, 2), 135),
    query: { page: 1, limit: 2 },
    onQueryChange: () => {},
    counts: { all: 135 },
  }
  const stop = { state: "ready" as const, onStop: () => {}, onRelease: () => {} }

  it("counts the robots from the server, and keeps the stop for a viewer who may do nothing else", () => {
    render(
      <ConsoleOverviewContent
        alarms={sampleConsoleAlarms}
        fleet={fleet}
        stop={stop}
        can={() => false}
        onAcknowledge={() => {}}
      />,
    )
    expect(screen.getByText("135")).toBeTruthy()
    expect(screen.getByRole("button", { name: /Emergency stop/ })).toBeTruthy()
    // Without alarms:acknowledge: the reason, and no Acknowledge buttons.
    expect(screen.getByText(/acknowledging them needs the alarms:acknowledge permission/)).toBeTruthy()
    expect(screen.queryByRole("button", { name: /^Acknowledge/ })).toBeNull()
  })

  it("acknowledges through a promise; a cancelled step-up says nothing; a failure is worded by its code", async () => {
    const onAcknowledge = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(apiError("ALREADY_CLEARED"))
    render(
      <ConsoleOverviewContent
        alarms={sampleConsoleAlarms}
        fleet={fleet}
        onAcknowledge={onAcknowledge}
        labels={{ errors: { ALREADY_CLEARED: "It cleared already." } }}
      />,
    )
    fireEvent.click(screen.getAllByRole("button", { name: /^Acknowledge/ })[0]!)
    await flush()
    expect(onAcknowledge).toHaveBeenCalledOnce()
    expect(screen.queryByText("It cleared already.")).toBeNull()
    fireEvent.click(screen.getAllByRole("button", { name: /^Acknowledge/ })[0]!)
    await flush()
    expect(screen.getByText("It cleared already.")).toBeTruthy()
  })

  it("passes the fleet's error code through to its table", () => {
    render(<ConsoleOverviewContent alarms={[]} fleet={{ ...fleet, state: "error", error: rateLimited }} />)
    expectWordedByCode()
  })
})
