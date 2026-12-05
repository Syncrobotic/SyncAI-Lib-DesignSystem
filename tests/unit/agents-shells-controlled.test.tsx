import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Bell, Bot } from "lucide-react"
import { StepUpCancelledError } from "@/registry/syncrobotic/hooks/use-step-up"
import { AgentRunsContent, sampleAgentRuns } from "@/registry/syncrobotic/blocks/agent-runs"
import { AgentTraceContent, sampleAgentTraceRun } from "@/registry/syncrobotic/blocks/agent-trace"
import { AgentApprovalContent, sampleAgentProposal } from "@/registry/syncrobotic/blocks/agent-approval"
import { AgentChatContent, type AgentChatTurn } from "@/registry/syncrobotic/blocks/agent-chat"
import { AgentRunGateContent, sampleAgentRun, type AgentRun } from "@/registry/syncrobotic/blocks/agent-run-gate"
import {
  AgentRunOutcomeContent,
  sampleAgentRunRobots,
  sampleAgentRunSummary,
} from "@/registry/syncrobotic/blocks/agent-run-outcome"
import {
  AgentToolPermissionsContent,
  sampleToolAgents,
  sampleToolCalls,
  sampleToolPolicies,
} from "@/registry/syncrobotic/blocks/agent-tool-permissions"
import { AppShellMobileTabs } from "@/registry/syncrobotic/blocks/app-shell-mobile-tabs"
import {
  AppShellControl,
  sampleControlRobots,
  sampleControlTabs,
} from "@/registry/syncrobotic/blocks/app-shell-control"
import * as zh from "@/registry/syncrobotic/lib/labels-zh-tw"

afterEach(cleanup)

// The contract every controlled block keeps (CONTRIBUTING.md, "Controlled blocks"): data and handlers from props, a
// refusal worded by its `code`, a cancelled step-up said nowhere, a denied action in view with its reason.
const query = { page: 1, limit: 20 }
const none = () => false
const refuse = (code: string) => Object.assign(new Error("server message, never shown"), { code })
const press = (el: HTMLElement) => act(async () => void fireEvent.click(el))
const isDisabledWithReason = (button: HTMLElement, reason: RegExp) => {
  expect(button.getAttribute("aria-disabled")).toBe("true")
  const ids = (button.getAttribute("aria-describedby") ?? "").split(" ")
  expect(ids.map((id) => document.getElementById(id)?.textContent ?? "").join(" ")).toMatch(reason)
}

describe("agent-runs", () => {
  it("shows the page it is given, counts from the server and pages from total", () => {
    const onQueryChange = vi.fn()
    render(
      <AgentRunsContent
        page={{ items: sampleAgentRuns.slice(0, 2), total: 45 }}
        query={query}
        onQueryChange={onQueryChange}
        counts={{ all: 45, attention: 7, running: 3 }}
        timeZone="UTC"
      />,
    )
    expect(screen.getByRole("radio", { name: "Needs someone 7" })).toBeTruthy()
    expect(screen.queryAllByText("Book overdue services")).toHaveLength(0)
    expect(screen.getByRole("navigation", { name: /pag/i })).toBeTruthy()
  })

  it("holds no sample runs: an empty page is its empty state", () => {
    render(<AgentRunsContent page={{ items: [], total: 0 }} query={query} onQueryChange={() => {}} />)
    expect(screen.getAllByText("No runs yet").length).toBeGreaterThan(0)
    expect(screen.queryByText("Reroute around door C3")).toBeNull()
  })

  it("Review needs agents:approve: disabled with the reason, never sent", async () => {
    const onReview = vi.fn()
    render(
      <AgentRunsContent
        page={{ items: sampleAgentRuns, total: 5 }}
        query={query}
        onQueryChange={() => {}}
        onReview={onReview}
        can={none}
      />,
    )
    const review = screen.getAllByRole("button", { name: "Review Reroute around door C3" })[0]!
    isDisabledWithReason(review, /agents:approve/)
    await press(review)
    expect(onReview).not.toHaveBeenCalled()
  })

  it("a refusal says its code's copy; a cancelled step-up says nothing", async () => {
    const onReview = vi.fn().mockRejectedValueOnce(refuse("RUN_GONE")).mockRejectedValueOnce(new StepUpCancelledError())
    render(
      <AgentRunsContent
        page={{ items: sampleAgentRuns, total: 5 }}
        query={query}
        onQueryChange={() => {}}
        onReview={onReview}
        labels={{ errors: { RUN_GONE: "That run has ended." } }}
      />,
    )
    await press(screen.getAllByRole("button", { name: "Review Reroute around door C3" })[0]!)
    expect(screen.getByText("That run has ended.")).toBeTruthy()
    expect(screen.queryByText("server message, never shown")).toBeNull()
    await press(screen.getByRole("button", { name: "Dismiss" }))
    await press(screen.getAllByRole("button", { name: "Review Reroute around door C3" })[0]!)
    expect(screen.queryByRole("alert")).toBeNull()
    // The alert folds shut keeping its words, out of reach.
    expect(screen.getByText("That did not work").closest("[data-slot=reveal]")?.getAttribute("data-state")).toBe(
      "closed",
    )
  })

  it("an error state words its code; zh-TW labels translate it", () => {
    render(
      <AgentRunsContent
        page={{ items: [], total: 0 }}
        query={query}
        onQueryChange={() => {}}
        state="error"
        error={{ code: "RATE_LIMITED" }}
        labels={zh.agentRunsLabels}
      />,
    )
    expect(screen.getByText(zh.dataStateLabels.errors.RATE_LIMITED!)).toBeTruthy()
    expect(screen.getByText("錯誤代碼：RATE_LIMITED")).toBeTruthy()
  })
})

describe("agent-trace", () => {
  it("draws the run it is given, with Stop while it runs", async () => {
    const onStop = vi.fn(async () => {})
    render(
      <AgentTraceContent
        run={{ ...sampleAgentTraceRun, status: "running" }}
        onStop={onStop}
        onRunAgain={async () => {}}
      />,
    )
    expect(screen.getByText("Check battery for each route")).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Run again" })).toBeNull()
    await press(screen.getByRole("button", { name: "Stop the run" }))
    expect(onStop).toHaveBeenCalledOnce()
  })

  it("Run again needs agents:run; stopping never does", () => {
    render(<AgentTraceContent run={sampleAgentTraceRun} onRunAgain={async () => {}} can={none} />)
    isDisabledWithReason(screen.getByRole("button", { name: "Run again" }), /agents:run/)
    cleanup()
    render(<AgentTraceContent run={{ ...sampleAgentTraceRun, status: "running" }} onStop={async () => {}} can={none} />)
    expect(screen.getByRole("button", { name: "Stop the run" }).getAttribute("aria-disabled")).toBeNull()
  })

  it("loads without a run", () => {
    render(<AgentTraceContent state="loading" />)
    expect(document.querySelector("[data-slot=data-state][data-state=loading]")).toBeTruthy()
  })
})

describe("agent-approval", () => {
  const outcome = () => document.querySelector("[data-slot=agent-approval] [role=status]")!
  const now = Date.parse("2026-11-26T21:58:00Z")

  it("says when it expires from the clock it is given, and expires rather than applying itself", () => {
    const { rerender } = render(
      <AgentApprovalContent proposal={sampleAgentProposal} now={now} onApprove={async () => {}} />,
    )
    expect(screen.getByText("Needs your approval · expires in 25 minutes")).toBeTruthy()
    rerender(<AgentApprovalContent proposal={sampleAgentProposal} now={now + 30 * 60_000} onApprove={async () => {}} />)
    expect(screen.queryByRole("button", { name: "Approve and send to robots" })).toBeNull()
    expect(outcome().textContent).toMatch(/expired before anyone decided/)
  })

  it("Approve and Send back need agents:approve, disabled with the reason", () => {
    render(
      <AgentApprovalContent
        proposal={sampleAgentProposal}
        now={now}
        onApprove={async () => {}}
        onReject={async () => {}}
        can={none}
      />,
    )
    isDisabledWithReason(screen.getByRole("button", { name: "Approve and send to robots" }), /agents:approve/)
    isDisabledWithReason(screen.getByRole("button", { name: "Send back" }), /agents:approve/)
  })

  it("Send back asks for a reason and sends it; a refusal keeps the form and says its code's copy", async () => {
    const onReject = vi.fn().mockRejectedValueOnce(refuse("PROPOSAL_DECIDED")).mockResolvedValueOnce(undefined)
    render(
      <AgentApprovalContent
        proposal={sampleAgentProposal}
        now={now}
        onReject={onReject}
        labels={{ errors: { PROPOSAL_DECIDED: "Someone already decided." } }}
      />,
    )
    await press(screen.getByRole("button", { name: "Send back" }))
    await act(async () => void fireEvent.submit(screen.getByRole("textbox").closest("form")!))
    expect(onReject).not.toHaveBeenCalled()
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Keep 9E37 at the door." } })
    await act(async () => void fireEvent.submit(screen.getByRole("textbox").closest("form")!))
    expect(onReject).toHaveBeenCalledWith("Keep 9E37 at the door.")
    expect(screen.getByText("Someone already decided.")).toBeTruthy()
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("Keep 9E37 at the door.")
  })

  it("a decided proposal shows what happened, from its data", () => {
    render(
      <AgentApprovalContent
        proposal={{ ...sampleAgentProposal, status: "approved", decidedBy: "Kai Chen", outcome: "Sent." }}
        now={now}
      />,
    )
    expect(screen.getByText("Approved by Kai Chen")).toBeTruthy()
    expect(outcome().textContent).toBe("Sent.")
  })
})

describe("agent-chat", () => {
  const turns: AgentChatTurn[] = [
    { id: "q", role: "user", dateTime: "2026-11-26T21:48:00Z", text: "Who is free?" },
    { id: "a", role: "assistant", dateTime: "2026-11-26T21:48:00Z", text: "Patrol dog", phase: "streaming" },
  ]

  it("draws the turns it is given, the time from Intl and no sample name", () => {
    render(<AgentChatContent turns={turns} timeZone="UTC" />)
    expect(screen.getByText("Who is free?")).toBeTruthy()
    expect(document.querySelector("[data-slot=message] time")?.textContent).toBe("21:48")
    expect(screen.queryByText("Mei Lin")).toBeNull()
    expect(screen.queryByText("Fleet assistant")).toBeNull()
  })

  it("an answer streams from props: while it does, Stop calls onStop", async () => {
    const onStop = vi.fn()
    render(<AgentChatContent turns={turns} onSend={() => {}} onStop={onStop} />)
    await press(screen.getByRole("button", { name: "Stop generating" }))
    expect(onStop).toHaveBeenCalledOnce()
  })

  it("sends through onSend; a refusal puts the text back and says its code's copy", async () => {
    const onSend = vi.fn().mockRejectedValueOnce(refuse("RATE_LIMITED"))
    render(
      <AgentChatContent
        turns={[]}
        onSend={onSend}
        labels={{ errors: { RATE_LIMITED: "Too many questions. Wait a minute." } }}
      />,
    )
    const box = screen.getByRole("textbox", { name: "Message the assistant" }) as HTMLTextAreaElement
    fireEvent.change(box, { target: { value: "Summarise tonight" } })
    await act(async () => void fireEvent.keyDown(box, { key: "Enter" }))
    expect(onSend).toHaveBeenCalledWith("Summarise tonight")
    expect(screen.getByText("Too many questions. Wait a minute.")).toBeTruthy()
    expect(box.value).toBe("Summarise tonight")
  })

  it("without agents:chat the box stays in view, disabled, and says why", () => {
    render(<AgentChatContent turns={[]} onSend={() => {}} suggestions={["Hi"]} can={none} />)
    expect(screen.getByText(/agents:chat/)).toBeTruthy()
    expect(screen.queryByRole("list", { name: "Suggested questions" })).toBeNull()
  })

  it("loading the conversation is a data state", () => {
    render(<AgentChatContent turns={[]} state="error" error={{ code: "NETWORK_ERROR" }} onRetry={() => {}} />)
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy()
  })
})

describe("agent-run-gate", () => {
  const now = Date.parse("2026-11-26T21:58:00Z")
  const decided = (decision: "deny" | "approve"): AgentRun => ({
    ...sampleAgentRun,
    steps: sampleAgentRun.steps.map((s) =>
      s.approval
        ? {
            ...s,
            status: decision === "deny" ? "skipped" : "running",
            approval: { ...s.approval, decision: { decision, reason: "Not tonight." } },
          }
        : ["confirm", "schedule"].includes(s.id) && decision === "deny"
          ? { ...s, status: "skipped" }
          : s,
    ),
  })

  it("the expiry is written from the ISO time and the clock it is given", () => {
    render(<AgentRunGateContent run={sampleAgentRun} now={now} timeZone="UTC" onDecide={async () => {}} />)
    expect(screen.getByText("Needs your approval · expires 22:23, in 25 min")).toBeTruthy()
  })

  it("the decision is a promise; the run passed back shows it", async () => {
    const onDecide = vi.fn(async () => {})
    const { rerender } = render(<AgentRunGateContent run={sampleAgentRun} now={now} onDecide={onDecide} />)
    await press(screen.getByRole("button", { name: "Approve and send to robots" }))
    expect(onDecide).toHaveBeenCalledWith({ stepId: "dispatch", decision: "approve", reason: undefined })
    rerender(<AgentRunGateContent run={decided("deny")} now={now} onDecide={onDecide} />)
    expect(screen.getByText("Skipped: you denied it. Not tonight.")).toBeTruthy()
    expect(screen.getAllByText(/which you denied/).length).toBeGreaterThan(0)
  })

  it("without agents:approve the three are disabled with the reason", () => {
    render(<AgentRunGateContent run={sampleAgentRun} now={now} onDecide={async () => {}} can={none} />)
    for (const name of ["Approve and send to robots", "Revise", "Deny"])
      isDisabledWithReason(screen.getByRole("button", { name }), /agents:approve/)
  })

  it("a refusal says its code's copy; a cancelled step-up says nothing", async () => {
    const onDecide = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(refuse("GATE_EXPIRED"))
    render(
      <AgentRunGateContent
        run={sampleAgentRun}
        now={now}
        onDecide={onDecide}
        labels={{ errors: { GATE_EXPIRED: "It expired." } }}
      />,
    )
    await press(screen.getByRole("button", { name: "Approve and send to robots" }))
    expect(screen.queryByText("That did not work")).toBeNull()
    await press(screen.getByRole("button", { name: "Approve and send to robots" }))
    expect(screen.getByText("It expired.")).toBeTruthy()
  })
})

describe("agent-run-outcome", () => {
  it("counts come from the server, not from the page", () => {
    render(
      <AgentRunOutcomeContent
        run={sampleAgentRunSummary}
        page={{ items: sampleAgentRunRobots.slice(0, 1), total: 240 }}
        query={query}
        onQueryChange={() => {}}
        counts={{ failed: 5, succeeded: 230, skipped: 5 }}
        onRetryFailed={async () => {}}
        timeZone="UTC"
      />,
    )
    expect(screen.getByRole("button", { name: "Retry 5 failed" })).toBeTruthy()
    expect(screen.getByText(/Ended 22:46, approved by Kai Chen/)).toBeTruthy()
  })

  it("Retry failed needs agents:run, disabled with the reason; confirmed, it calls onRetryFailed once", async () => {
    const props = {
      run: sampleAgentRunSummary,
      page: { items: sampleAgentRunRobots, total: 11 },
      query,
      onQueryChange: () => {},
      counts: { failed: 2 },
    }
    render(<AgentRunOutcomeContent {...props} onRetryFailed={async () => {}} can={none} />)
    isDisabledWithReason(screen.getByRole("button", { name: "Retry 2 failed" }), /agents:run/)
    cleanup()
    const onRetryFailed = vi.fn(async () => {})
    render(<AgentRunOutcomeContent {...props} onRetryFailed={onRetryFailed} />)
    await press(screen.getByRole("button", { name: "Retry 2 failed" }))
    await press(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Send again" }))
    expect(onRetryFailed).toHaveBeenCalledOnce()
  })
})

describe("agent-tool-permissions", () => {
  it("without agents:manage every policy is disabled and Save says why", () => {
    render(
      <AgentToolPermissionsContent
        agents={sampleToolAgents}
        policies={sampleToolPolicies}
        onSave={async () => {}}
        can={none}
      />,
    )
    const group = screen.getByRole("radiogroup", { name: "Read schedule, Route planner" })
    for (const r of within(group).getAllByRole("radio")) expect((r as HTMLButtonElement).disabled).toBe(true)
    expect(document.getElementById(group.getAttribute("aria-describedby")!)!.textContent).toMatch(/agents:manage/)
    isDisabledWithReason(screen.getByRole("button", { name: "Save changes" }), /agents:manage/)
  })

  it("a refused save keeps the changes and says its code's copy; a cancelled step-up says nothing", async () => {
    const onSave = vi
      .fn()
      .mockRejectedValueOnce(new StepUpCancelledError())
      .mockRejectedValueOnce(refuse("POLICY_LOCKED"))
    render(
      <AgentToolPermissionsContent
        agents={sampleToolAgents}
        policies={sampleToolPolicies}
        onSave={onSave}
        labels={{ errors: { POLICY_LOCKED: "Locked by your organisation." } }}
      />,
    )
    await press(
      within(screen.getByRole("radiogroup", { name: "Read schedule, Route planner" })).getByRole("radio", {
        name: "Blocked",
      }),
    )
    await press(screen.getByRole("button", { name: "Save changes" }))
    expect(screen.queryByText("That did not save")).toBeNull()
    expect(screen.getByText("1 unsaved change")).toBeTruthy()
    await press(screen.getByRole("button", { name: "Save changes" }))
    expect(screen.getByText("Locked by your organisation.")).toBeTruthy()
    expect(screen.getByText("1 unsaved change")).toBeTruthy()
  })

  it("the audit shows its page and the server's total", () => {
    render(
      <AgentToolPermissionsContent
        agents={sampleToolAgents}
        policies={sampleToolPolicies}
        calls={{ items: sampleToolCalls.slice(0, 2), total: 120 }}
        callsQuery={query}
        onCallsQueryChange={() => {}}
        timeZone="UTC"
      />,
    )
    expect(screen.getByText("120 calls")).toBeTruthy()
    expect(screen.getAllByText("Nov 26, 2026, 21:58").length).toBeGreaterThan(0)
  })
})

describe("app-shell-mobile-tabs", () => {
  const tabs = [
    { key: "robots", label: "Robots", icon: Bot },
    { key: "events", label: "Events", icon: Bell, badge: 4 },
  ]

  it("the active tab, its badges, search and the user come from props", () => {
    const onTabChange = vi.fn()
    render(
      <AppShellMobileTabs
        product="Fleet"
        tabs={tabs}
        active="events"
        onTabChange={onTabChange}
        user={{ name: "Ada", initials: "A" }}
        onUserClick={() => {}}
      >
        page
      </AppShellMobileTabs>,
    )
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Events")
    expect(screen.queryByRole("button", { name: "Search Fleet" })).toBeNull()
    expect(screen.getByRole("button", { name: "Account, Ada" })).toBeTruthy()
    expect(screen.getByRole("button", { name: /Events/ }).textContent).toContain("4")
    fireEvent.click(screen.getByRole("button", { name: /Robots/ }))
    expect(onTabChange).toHaveBeenCalledWith("robots")
    // Controlled: the product moves the tab, not the click.
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Events")
  })
})

describe("app-shell-control", () => {
  it("the stop is always there, whatever the viewer may do, and its state comes from props", () => {
    const onStop = vi.fn()
    const { rerender } = render(
      <AppShellControl robots={sampleControlRobots} tabs={sampleControlTabs} onStop={onStop} can={none}>
        page
      </AppShellControl>,
    )
    fireEvent.pointerDown(screen.getByRole("button", { name: /Emergency stop/ }))
    expect(onStop).toHaveBeenCalled()
    rerender(
      <AppShellControl
        robots={sampleControlRobots}
        tabs={sampleControlTabs}
        onStop={onStop}
        stop="stopped"
        onRelease={() => {}}
        can={none}
      >
        page
      </AppShellControl>,
    )
    expect(screen.getByText("Patrol dog 7F3A stopped from this phone")).toBeTruthy()
    // Releasing needs the permission; without it the slider is locked and says who can.
    expect(screen.getByText("Only operators can release")).toBeTruthy()
  })

  it("holds no sample robots, notifications or page", () => {
    render(
      <AppShellControl
        robots={[{ id: "A1", name: "Robot A1", status: "normal", state: "Docked" }]}
        tabs={[{ key: "today", label: "Today", icon: Bot }]}
        onStop={() => {}}
      >
        mine
      </AppShellControl>,
    )
    expect(screen.getByText("mine")).toBeTruthy()
    expect(screen.queryByText(/Patrol dog/)).toBeNull()
    expect(screen.queryByText("Rounds today")).toBeNull()
  })
})
