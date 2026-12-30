// What a product relies on from Chart: series told apart by line style (not colour alone) in the legend and tooltip,
// numbers written one way on server and browser, and a table with the same data.
import { cleanup, render, screen, within } from "@testing-library/react"
import { Area, Bar, Line, LineChart, XAxis } from "recharts"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartSwatch,
  ChartTable,
  ChartTooltipContent,
  chartNumber,
} from "@/registry/syncrobotic/ui/chart"

const config: ChartConfig = {
  speed: { label: "Speed", color: 1, unit: "m/s" },
  load: { label: "Load", color: 2 },
  heat: { label: "Heat", color: 3 },
  other: { label: "Other", color: 4 },
}

// happy-dom lays nothing out, and ResponsiveContainer draws nothing at 0 × 0: give every box a size. Recharts 3.11.3
// measures clientWidth and clientHeight; the chart inside it reads getBoundingClientRect.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ width: 400, height: 200 }),
  )
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400)
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(200)
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

// Stands in for a Recharts chart, so the legend and tooltip can be drawn with a known payload instead of a hover.
function Probe({ children }: { children?: React.ReactNode }) {
  void children
  return (
    <>
      <ChartLegendContent payload={[{ dataKey: "heat" }, { dataKey: "speed" }, { dataKey: "load" }]} />
      <ChartTooltipContent
        active
        label="12:00"
        payload={[
          { dataKey: "speed", value: -1234.5, graphicalItemId: "speed" },
          { dataKey: "load", value: "high", graphicalItemId: "load" },
          { dataKey: "x", value: 3, graphicalItemId: "x" },
        ]}
      />
    </>
  )
}

const swatchDash = (li: Element) => li.querySelector("line")?.getAttribute("stroke-dasharray") ?? null

describe("ChartContainer", () => {
  it("is a named figure that maps each series to its palette slot", () => {
    render(
      <ChartContainer config={config} label="Speed over the shift">
        <Probe />
      </ChartContainer>,
    )
    const figure = screen.getByRole("figure", { name: "Speed over the shift" })
    expect(figure.style.getPropertyValue("--color-speed")).toBe("var(--chart-1)")
    expect(figure.style.getPropertyValue("--color-other")).toBe("var(--chart-4)")
  })

  it("keeps the series colours when the product passes its own style", () => {
    render(
      <ChartContainer config={config} label="Speed" style={{ height: 120 }}>
        <Probe />
      </ChartContainer>,
    )
    const figure = screen.getByRole("figure")
    expect(figure.style.getPropertyValue("--color-speed")).toBe("var(--chart-1)")
    expect(figure.style.height).toBe("120px")
  })

  it("the legend follows the config order, with solid, dashed and dotted lines and square swatches for bars", () => {
    render(
      <ChartContainer config={config} label="Fleet">
        <Probe>
          <Line dataKey="speed" />
          <Area dataKey="load" />
          <Bar dataKey="heat" />
          <Line dataKey="unknown" />
          text
        </Probe>
      </ChartContainer>,
    )
    const items = within(screen.getAllByRole("list")[0]!).getAllByRole("listitem")
    expect(items.map((li) => li.textContent)).toEqual(["Speed", "Load", "Heat"])
    expect(swatchDash(items[0]!)).toBeNull()
    expect(swatchDash(items[1]!)).toBe("6 4")
    expect(items[2]!.querySelector("svg")).toBeNull()
    expect(items[2]!.querySelector("span")?.style.background).toBe("var(--color-heat)")
  })

  it("draws a legend from a real Recharts chart, a stacked area counting as a band", () => {
    render(
      <ChartContainer config={config} label="Fleet">
        <LineChart
          data={[
            { t: 1, speed: 1, load: 2, heat: 3 },
            { t: 2, speed: 2, load: 1, heat: 1 },
          ]}
        >
          <XAxis dataKey="t" />
          <ChartLegend />
          <Line dataKey="speed" isAnimationActive={false} />
          <Line dataKey="load" strokeDasharray="2 2" isAnimationActive={false} />
          <Area dataKey="heat" stackId="a" isAnimationActive={false} />
        </LineChart>
      </ChartContainer>,
    )
    const items = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(items.map((li) => li.textContent)).toEqual(["Speed", "Load", "Heat"])
    expect(swatchDash(items[1]!)).toBe("6 4")
    expect(items[2]!.querySelector("svg")).toBeNull()
  })

  it("draws the accent's line 3 px and every other 1.5 px, in the chart and the legend, unless a line sets its own", () => {
    const { container } = render(
      <ChartContainer config={config} label="Fleet">
        <LineChart
          data={[
            { t: 1, speed: 1, load: 2, heat: 3 },
            { t: 2, speed: 2, load: 1, heat: 1 },
          ]}
        >
          <XAxis dataKey="t" />
          <ChartLegend />
          <Line dataKey="speed" isAnimationActive={false} />
          <Line dataKey="load" isAnimationActive={false} />
          <Line dataKey="heat" strokeWidth={5} isAnimationActive={false} />
        </LineChart>
      </ChartContainer>,
    )
    const curves = [...container.querySelectorAll(".recharts-line-curve")].map((c) => c.getAttribute("stroke-width"))
    expect(curves).toEqual(["3", "1.5", "5"])
    const items = within(screen.getByRole("list")).getAllByRole("listitem")
    const swatchWidth = (li: Element) => li.querySelector("line")?.getAttribute("stroke-width")
    expect(items.map(swatchWidth)).toEqual(["3", "1.5", "1.5"])
  })
})

describe("ChartTooltipContent", () => {
  it("writes the x value, then each series with its name, number and unit", () => {
    render(
      <ChartContainer config={config} label="Fleet">
        <Probe />
      </ChartContainer>,
    )
    const rows = within(screen.getAllByRole("list")[1]!).getAllByRole("listitem")
    expect(screen.getByText("12:00")).toBeTruthy()
    expect(rows.map((li) => li.textContent)).toEqual(["Speed−1,234.5 m/s", "Loadhigh", "x3"])
  })

  it("takes formatters, and draws nothing when inactive or empty", () => {
    const Tip = (p: React.ComponentProps<typeof ChartTooltipContent>) => (
      <ChartContainer config={config} label="Fleet">
        <ChartTooltipContent {...p} />
      </ChartContainer>
    )
    const { rerender } = render(
      <Tip
        active
        label={5}
        payload={[{ dataKey: "speed", value: 2, graphicalItemId: "speed" }]}
        labelFormatter={(l) => `At ${String(l)} s`}
        formatter={(v, k) => `${k}=${Number(v) * 2}`}
      />,
    )
    expect(screen.getByText("At 5 s")).toBeTruthy()
    expect(screen.getByText("speed=4")).toBeTruthy()
    rerender(<Tip active={false} payload={[{ dataKey: "speed", value: 2, graphicalItemId: "speed" }]} />)
    expect(screen.queryByRole("list")).toBeNull()
    rerender(<Tip active payload={[]} />)
    expect(screen.queryByRole("list")).toBeNull()
  })
})

describe("chart parts outside ChartContainer", () => {
  it("say where they belong", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<ChartSwatch dataKey="speed" />)).toThrow("inside <ChartContainer>")
  })
})

describe("ChartLegendContent", () => {
  it("draws nothing with no payload", () => {
    render(
      <ChartContainer config={config} label="Fleet">
        <ChartLegendContent />
      </ChartContainer>,
    )
    expect(screen.queryByRole("list")).toBeNull()
  })
})

describe("chartNumber", () => {
  it("groups, keeps up to three decimals, and writes a true minus", () => {
    expect(chartNumber(12345.6789)).toBe("12,345.679")
    expect(chartNumber(-3)).toBe("−3")
    expect(chartNumber("-3")).toBe("−3")
  })

  it("does not write minus zero, and leaves text that is not a number as it is", () => {
    expect(chartNumber(-0.0001)).toBe("0")
    expect(chartNumber("n/a")).toBe("n/a")
    expect(chartNumber(" ")).toBe(" ")
  })
})

describe("ChartTable", () => {
  it("has a column per series with its unit, and a dash for a missing value", () => {
    render(
      <ChartTable
        config={config}
        x="t"
        xLabel="Time"
        data={[
          { t: "12:00", speed: 1500, load: "high", heat: null },
          { t: "12:05", speed: -2, load: 3 },
        ]}
      />,
    )
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Time",
      "Speed (m/s)",
      "Load",
      "Heat",
      "Other",
    ])
    const rows = screen.getAllByRole("row").slice(1)
    expect(
      within(rows[0]!)
        .getAllByRole("cell")
        .map((c) => c.textContent),
    ).toEqual(["12:00", "1,500", "high", "–", "–"])
    expect(within(rows[1]!).getAllByRole("cell")[1]!.textContent).toBe("−2")
  })
})
