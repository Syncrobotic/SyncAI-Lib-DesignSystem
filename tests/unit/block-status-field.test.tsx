import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { CardSite, sampleSites } from "@/registry/syncrobotic/blocks/card-site"
import { RobotStatusCard, sampleRobotStatus } from "@/registry/syncrobotic/blocks/robot-status-card"

afterEach(cleanup)

describe("a block's state takes status; the deprecated tone draws the same", () => {
  it("robot status card", () => {
    const now = render(<RobotStatusCard robot={sampleRobotStatus} />).container.innerHTML
    cleanup()
    const { status, ...rest } = sampleRobotStatus.state as { status: "active"; label: string }
    const old = render(<RobotStatusCard robot={{ ...sampleRobotStatus, state: { ...rest, tone: status } }} />).container
      .innerHTML
    expect(old).toBe(now)
  })
  it("site card", () => {
    const now = render(<CardSite sites={sampleSites} />).container.innerHTML
    cleanup()
    const sites = sampleSites.map((s) => {
      const { status, label } = s.state as { status: "normal"; label: string }
      return { ...s, state: { tone: status, label } }
    })
    expect(render(<CardSite sites={sites} />).container.innerHTML).toBe(now)
  })
})
