import * as React from "react"
import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { AttitudeIndicator, Gauge } from "@/registry/syncrobotic/ui/attitude"
import { Meter } from "@/registry/syncrobotic/ui/meter"
import { MetricCard } from "@/registry/syncrobotic/ui/metric-card"

afterEach(cleanup)

const attr = (el: React.ReactElement, slot: string, name: string) => {
  const { container } = render(el)
  const v = container.querySelector(`[data-slot="${slot}"]`)?.getAttribute(name)
  cleanup()
  return v
}

describe("the root says its look: the size always, a boolean only when on", () => {
  it("AttitudeIndicator and Gauge write data-size, default included", () => {
    expect(attr(<AttitudeIndicator label="Attitude" roll={0} pitch={0} />, "attitude", "data-size")).toBe("md")
    expect(attr(<AttitudeIndicator label="Attitude" size="lg" roll={0} pitch={0} />, "attitude", "data-size")).toBe(
      "lg",
    )
    expect(attr(<Gauge label="Pack" value={47} max={54} />, "gauge", "data-size")).toBe("md")
    expect(attr(<Gauge label="Pack" size="sm" value={47} max={54} />, "gauge", "data-size")).toBe("sm")
  })

  it("Meter writes data-inline and MetricCard data-loading only when true", () => {
    expect(attr(<Meter label="Disk" value={40} max={100} />, "meter", "data-inline")).toBeNull()
    expect(attr(<Meter label="Disk" value={40} max={100} inline />, "meter", "data-inline")).toBe("")
    expect(attr(<MetricCard label="Robots" value="12" />, "metric-card", "data-loading")).toBeNull()
    expect(attr(<MetricCard label="Robots" value="12" loading />, "metric-card", "data-loading")).toBe("")
  })
})
