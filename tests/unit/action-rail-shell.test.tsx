import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ActionRailShell } from "@/registry/syncrobotic/blocks/action-rail-shell"

afterEach(cleanup)

const shell = (onBack = vi.fn(), extra?: React.ReactNode) => {
  render(
    <ActionRailShell
      title="Batch 12"
      onBack={onBack}
      step={{ title: "Review 12 new labels", description: "Check the boxes." }}
      primary={{ label: "Start review" }}
      secondary={[{ label: "Export labels" }]}
    >
      <input aria-label="Note" />
      {extra}
    </ActionRailShell>,
  )
  return onBack
}

describe("ActionRailShell", () => {
  it("holds the step: its title names the rail, one primary and the small actions", () => {
    shell()
    expect(screen.getByRole("complementary", { name: "Review 12 new labels" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Start review" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Export labels" })).toBeTruthy()
  })

  // #588: a head row as tall as a column's, the step's title on one line, and a help button at its end.
  it("draws the rail's head row (even with no title), one-line step title, and the step's trailing button", () => {
    const { rerender } = render(
      <ActionRailShell
        title="Batch 12"
        header={{ title: "Labelling", actions: <button type="button">Filter</button> }}
        step={{ title: "Review 12 new labels" }}
        stepTrailing={<button type="button">How to review</button>}
        primary={{ label: "Start review" }}
      >
        <p>Frames</p>
      </ActionRailShell>,
    )
    const rail = screen.getByRole("complementary", { name: "Review 12 new labels" })
    const head = rail.querySelector("[data-slot=action-rail-column-header]")!
    expect(head.textContent).toContain("Labelling")
    expect(head.textContent).toContain("Filter")
    expect(rail.querySelector("[data-slot=action-rail-step-title]")?.className).toContain("truncate")
    expect(
      rail
        .querySelector("[data-slot=action-rail-step-trailing]")
        ?.contains(screen.getByRole("button", { name: "How to review" })),
    ).toBe(true)
    rerender(
      <ActionRailShell title="Batch 12" header={{}} step={{ title: "Review" }} primary={{ label: "Start review" }}>
        <p>Frames</p>
      </ActionRailShell>,
    )
    expect(document.querySelector("[data-slot=action-rail] [data-slot=action-rail-column-header]")).toBeTruthy()
  })

  it("has no home link without a logo", () => {
    shell()
    expect(document.querySelector("[data-slot=action-rail-home]")).toBeNull()
  })

  it("puts the logo first in the bar as a link home, named by the product", () => {
    render(
      <ActionRailShell
        title="Batch 12"
        logo={<svg aria-hidden="true" />}
        product="Data console"
        home="/console"
        step={{ title: "Review", description: "Check the boxes." }}
        primary={{ label: "Start review" }}
      >
        <p>Frames</p>
      </ActionRailShell>,
    )
    const link = screen.getByRole("link", { name: "Data console" })
    expect(link.getAttribute("href")).toBe("/console")
    expect(link.closest("header")?.firstElementChild).toBe(link)
  })

  it("names the logo link Home without a product", () => {
    render(
      <ActionRailShell
        title="Batch 12"
        logo={<svg aria-hidden="true" />}
        step={{ title: "Review", description: "Check the boxes." }}
        primary={{ label: "Start review" }}
      >
        <p>Frames</p>
      </ActionRailShell>,
    )
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/")
  })

  it("shows a rail action's keys only with a fine pointer, keeps its name, and gives assistive tech aria-keyshortcuts", () => {
    render(
      <ActionRailShell
        title="Batch 12"
        step={{ title: "Review", description: "Check the boxes." }}
        primary={{ label: "Accept", shortcut: "Enter" }}
        secondary={[{ label: "Skip", shortcut: "s" }, { label: "Undo", shortcut: "mod+z" }, { label: "Export" }]}
      >
        <p>Frames</p>
      </ActionRailShell>,
    )
    const accept = screen.getByRole("button", { name: "Accept" })
    expect(accept.getAttribute("aria-keyshortcuts")).toBe("Enter")
    const keys = accept.querySelector<HTMLElement>("[data-slot=action-rail-shortcut]")!
    expect(keys.getAttribute("aria-hidden")).toBe("true")
    expect(keys.className.split(" ")).toEqual(expect.arrayContaining(["hidden", "any-pointer-fine:inline-flex"]))
    expect(screen.getByRole("button", { name: "Skip" }).getAttribute("aria-keyshortcuts")).toBe("S")
    // jsdom's navigator.platform is not a Mac, so mod is Ctrl.
    const undo = screen.getByRole("button", { name: "Undo" })
    expect(undo.getAttribute("aria-keyshortcuts")).toBe("Control+Z")
    expect([...undo.querySelectorAll("kbd kbd")].map((k) => k.textContent)).toEqual(["Ctrl", "Z"])
    expect(screen.getByRole("button", { name: "Export" }).hasAttribute("aria-keyshortcuts")).toBe(false)
  })

  it("goes back on ← and Esc and with the back button", () => {
    const back = shell()
    fireEvent.keyDown(document.body, { key: "Escape" })
    fireEvent.keyDown(document.body, { key: "ArrowLeft" })
    fireEvent.click(screen.getByRole("button", { name: "Back" }))
    expect(back).toHaveBeenCalledTimes(3)
  })

  it("leaves the keys alone while typing, with a modifier, or in a widget that uses arrows", () => {
    const back = shell(
      vi.fn(),
      <div role="tablist" aria-label="Views">
        <button role="tab">A</button>
      </div>,
    )
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Note" }), { key: "ArrowLeft" })
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Note" }), { key: "Escape" })
    fireEvent.keyDown(document.body, { key: "ArrowLeft", altKey: true })
    fireEvent.keyDown(screen.getByRole("tab"), { key: "ArrowLeft" })
    expect(back).not.toHaveBeenCalled()
  })

  it("leaves Esc to an open overlay", () => {
    const back = shell(vi.fn(), <div role="dialog" data-state="open" />)
    fireEvent.keyDown(document.body, { key: "Escape" })
    expect(back).not.toHaveBeenCalled()
  })
})

describe("ActionRailShell keys (#334)", () => {
  const rail = (label: string, loading = false) => (
    <ActionRailShell
      title="Run"
      step={{ title: "Run the model" }}
      primary={{ label, loading }}
      secondary={[{ id: "export", label: label === "Run" ? "Export" : "Export partial" }]}
    >
      <p>Content</p>
    </ActionRailShell>
  )

  it("keeps the primary the same element, and focus on it, when its label changes", () => {
    const { rerender } = render(rail("Run"))
    const run = screen.getByRole("button", { name: "Run" })
    run.focus()
    rerender(rail("Stop", true))
    const stop = screen.getByRole("button", { name: /Stop/ })
    expect(stop).toBe(run)
    expect(document.activeElement).toBe(stop)
    rerender(rail("Run"))
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Run" }))
  })

  it("keeps a secondary with an id the same element when its label changes", () => {
    const { rerender } = render(rail("Run"))
    screen.getByRole("button", { name: "Export" }).focus()
    rerender(rail("Stop"))
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Export partial" }))
  })
})

describe("ActionRailShell danger primary", () => {
  const rail = (
    primary: React.ComponentProps<typeof ActionRailShell>["primary"],
    secondary: React.ComponentProps<typeof ActionRailShell>["secondary"] = [{ label: "Dismiss" }],
  ) =>
    render(
      <ActionRailShell title="Lobby" step={{ title: "Suspected fire" }} primary={primary} secondary={secondary}>
        <p>Camera</p>
      </ActionRailShell>,
    )
  const button = (name: string) => screen.getByRole("button", { name })
  const classes = (el: Element) => el.className.split(" ")

  it("is the danger tint with a danger edge and words, never solid red", () => {
    rail({ label: "Confirm fire and alert", tone: "danger" })
    const b = button("Confirm fire and alert")
    expect(b.getAttribute("data-tone")).toBe("danger")
    expect(classes(b)).toEqual(expect.arrayContaining(["bg-danger-subtle", "text-danger", "ring-danger", "w-full"]))
    expect(classes(b)).not.toContain("bg-danger")
    expect(classes(b)).not.toContain("bg-stop")
    expect(classes(b)).not.toContain("bg-primary")
    // Hover thickens the edge rather than fading the fill: nothing translucent, as high contrast asks.
    expect(b.className).not.toMatch(/\/\d/)
  })

  it("is the disabled primary when disabled, with its reason, and keeps the danger look while busy", () => {
    rail({
      label: "Confirm fire and alert",
      tone: "danger",
      disabled: true,
      disabledReason: "No camera confirms it yet.",
    })
    const b = button("Confirm fire and alert")
    expect(b.getAttribute("data-tone")).toBe("neutral")
    expect(b.className).not.toMatch(/danger/)
    expect(classes(b)).toContain("bg-primary")
    expect(b.getAttribute("aria-describedby")).toBeTruthy()
    cleanup()
    rail({ label: "Alerting the site", tone: "danger", loading: true })
    expect(button("Alerting the site").getAttribute("data-tone")).toBe("danger")
  })

  it("changes nothing without tone", () => {
    rail({ label: "Start patrol" }, [{ label: "Dismiss", tone: "danger" }, { label: "Help" }])
    expect(button("Start patrol").getAttribute("data-tone")).toBe("neutral")
    expect(classes(button("Start patrol"))).toContain("bg-primary")
    expect(button("Start patrol").className).not.toMatch(/danger/)
    expect(button("Help").className).not.toMatch(/danger/)
  })

  it("gives a danger secondary danger words, and the danger tint on hover and focus, no edge", () => {
    rail({ label: "Start patrol" }, [{ label: "Delete this job", tone: "danger" }])
    const b = button("Delete this job")
    expect(b.getAttribute("data-tone")).toBe("danger")
    expect(classes(b)).toEqual(
      expect.arrayContaining([
        "text-danger",
        "hover:bg-danger-subtle",
        "hover:text-danger",
        "focus-visible:bg-danger-subtle",
      ]),
    )
    expect(classes(b)).not.toContain("ring-danger")
    expect(classes(b)).not.toContain("hover:bg-accent")
    expect(classes(b)).not.toContain("hover:text-accent-foreground")
    cleanup()
    rail({ label: "Start patrol" }, [{ label: "Delete this job", tone: "danger", disabled: true }])
    expect(button("Delete this job").className).not.toMatch(/danger/)
  })

  it("keeps a danger secondary danger in the phone menu, after a separator", () => {
    rail({ label: "Start patrol" }, [{ label: "Help" }, { label: "Delete this job", tone: "danger" }])
    const more = screen.getByRole("button", { name: /more/i })
    fireEvent.pointerDown(more, { button: 0, ctrlKey: false, pointerType: "mouse" })
    const item = screen.getByRole("menuitem", { name: "Delete this job" })
    expect(item.className).toMatch(/text-danger/)
    expect(screen.getByRole("menuitem", { name: "Help" }).className).not.toMatch(/danger/)
    expect(screen.getAllByRole("separator")).toHaveLength(1)
  })
})

describe("ActionRailShell as a workspace (#343, #312)", () => {
  const workspace = (extra: Partial<React.ComponentProps<typeof ActionRailShell>> = {}) =>
    render(
      <ActionRailShell
        title="Run 42"
        step={{ title: "Run the model" }}
        primary={{ label: "Run" }}
        secondary={[{ label: "Reset fields" }]}
        leading={{ title: "History", children: <p>Past runs</p> }}
        panel={{ title: "Controls", children: <input aria-label="Prompt" /> }}
        {...extra}
      >
        <p>Picture</p>
      </ActionRailShell>,
    )

  it("names the side columns as complementary landmarks around one main, with the rail as a region in the panel", () => {
    workspace()
    expect(screen.getAllByRole("main")).toHaveLength(1)
    const history = screen.getByRole("complementary", { name: "History", hidden: true })
    const controls = screen.getByRole("complementary", { name: "Controls" })
    expect(history.getAttribute("data-slot")).toBe("action-rail-leading")
    expect(controls.getAttribute("data-slot")).toBe("action-rail-panel")
    const rail = screen.getByRole("region", { name: "Run the model" })
    expect(controls.contains(rail)).toBe(true)
    expect(controls.contains(screen.getByRole("textbox", { name: "Prompt" }))).toBe(true)
    // The head rows are one part, so the columns' hairlines line up.
    expect(document.querySelectorAll("[data-slot=action-rail-column-header]")).toHaveLength(2)
  })

  it("keeps the leading column 288 px with no width, as before, and widens it only from 1536 px", () => {
    const leading = () => document.querySelector<HTMLElement>("[data-slot=action-rail-leading]")!
    workspace()
    expect(leading().getAttribute("data-width")).toBe("md")
    expect(leading().className).toContain("w-72")
    expect(leading().className).not.toMatch(/2xl:/)
    cleanup()
    workspace({ leading: { title: "Cameras", width: "lg", children: <p>Tiles</p> } })
    expect(leading().getAttribute("data-width")).toBe("lg")
    const lg = leading().className
    expect(lg.split(" ")).toEqual(expect.arrayContaining(["w-72", "2xl:w-120", "shrink-0"]))
    cleanup()
    // The deprecated names draw md and lg until the next minor release, and data-width keeps the name passed.
    workspace({ leading: { title: "Cameras", width: "wide", children: <p>Tiles</p> } })
    expect(leading().className).toBe(lg)
    expect(leading().getAttribute("data-width")).toBe("wide")
    cleanup()
    workspace({ leading: { title: "Cameras", width: "default", children: <p>Tiles</p> } })
    expect(leading().className.split(" ")).not.toContain("2xl:w-120")
    cleanup()
    workspace({ leading: { title: "Cameras", width: "fill", children: <p>Tiles</p> } })
    // An equal share with main, which is flex-1 too; it may shrink below its content like main.
    expect(leading().className.split(" ")).toEqual(expect.arrayContaining(["w-72", "2xl:flex-1", "2xl:min-w-0"]))
  })

  it("leaves the panel's width alone: only the leading column reads width", () => {
    workspace({ panel: { title: "Controls", width: "fill", children: <p>Fields</p> } })
    const panel = document.querySelector<HTMLElement>("[data-slot=action-rail-panel]")!
    expect(panel.hasAttribute("data-width")).toBe(false)
    expect(panel.className).toContain("lg:w-90")
    expect(panel.className).not.toMatch(/flex-1/)
  })

  it("draws no panel group or handle without resizable", () => {
    workspace()
    expect(document.querySelector("[data-group], [role=separator]")).toBeNull()
  })

  it("with a resizable panel, puts main and the panel in a group split by one handle; the rest stays outside", () => {
    workspace({ panel: { title: "Controls", resizable: { min: "20rem", autoSaveId: "t" }, children: <p>Fields</p> } })
    const group = document.querySelector<HTMLElement>("[data-group]")!
    const panel = document.querySelector<HTMLElement>("[data-slot=action-rail-panel]")!
    expect(group.contains(screen.getByRole("main"))).toBe(true)
    expect(group.contains(panel)).toBe(true)
    expect(group.contains(document.querySelector("[data-slot=action-rail-leading]"))).toBe(false)
    expect(panel.contains(screen.getByRole("region", { name: "Run the model" }))).toBe(true)
    expect(group.querySelectorAll("[role=separator]")).toHaveLength(1)
    // Below 1024 px the group and its panels lay out as if absent.
    expect(group.className.split(" ")).toEqual(expect.arrayContaining(["max-lg:contents!"]))
    expect(panel.className).not.toContain("lg:w-90")
  })

  it("keeps the rail its own complementary column without a panel", () => {
    workspace({ panel: undefined })
    expect(screen.getByRole("complementary", { name: "Run the model" })).toBeTruthy()
  })

  it("folds header items that do not fit into the ⋯ menu, last first", () => {
    // A 400 px bar, 100 px items and a 44 px ⋯ button: three fit beside the menu, the last two fold.
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.dataset.item ? 100 : this.dataset.slot === "action-rail-header-more" ? 44 : 0
    })
    const client = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.tagName === "HEADER" ? 400 : 0
    })
    const RO = globalThis.ResizeObserver
    globalThis.ResizeObserver = class {
      cb: ResizeObserverCallback
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb
      }
      observe() {
        this.cb([], this as unknown as ResizeObserver)
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
    try {
      const onSelect = vi.fn()
      workspace({
        headerItems: ["Research", "Engine", "Status", "Theme", "Share"].map((label) => ({
          id: label,
          label,
          onSelect,
        })),
      })
      // Folded items stay mounted (display: none, no stylesheet here), so they keep their state and come back as they were.
      const hidden = (name: string) =>
        screen.getByRole("button", { name }).closest("[data-item]")!.classList.contains("hidden")
      expect(["Research", "Engine", "Status", "Theme", "Share"].map(hidden)).toEqual([false, false, false, true, true])
      expect(screen.getByRole("button", { name: "More" }).getAttribute("data-slot")).toBe("action-rail-header-more")
    } finally {
      globalThis.ResizeObserver = RO
      width.mockRestore()
      client.mockRestore()
    }
  })

  it("shows every header item when there is room, and no ⋯", () => {
    workspace({ headerItems: [{ id: "share", label: "Share", onSelect: () => {} }] })
    expect(screen.getByRole("button", { name: "Share" })).toBeTruthy()
    expect(screen.queryByRole("button", { name: "More" })).toBeNull()
  })

  it("takes its words from labels; the old one-word props still win", () => {
    render(
      <ActionRailShell
        title="Run"
        onBack={() => {}}
        backLabel="Up"
        labels={{ back: "返回", stepLabel: "下一步" }}
        step={{ title: "Run" }}
        primary={{ label: "Go" }}
      >
        <p>x</p>
      </ActionRailShell>,
    )
    expect(screen.getByRole("button", { name: "Up" })).toBeTruthy()
    expect(screen.getByText("下一步")).toBeTruthy()
  })

  it("keeps a plain title without onTitleChange", () => {
    shell()
    const h1 = screen.getByRole("heading", { level: 1, name: "Batch 12" })
    expect(h1.querySelector("button")).toBeNull()
  })

  it("with onTitleChange, the title is edited in place; Esc in its field cancels without going back", () => {
    const onTitleChange = vi.fn()
    const onBack = vi.fn()
    render(
      <ActionRailShell
        title="Batch 12"
        onTitleChange={onTitleChange}
        onBack={onBack}
        labels={{ renameTitle: "Rename batch" }}
        step={{ title: "Review" }}
        primary={{ label: "Start review" }}
      >
        <p>Frames</p>
      </ActionRailShell>,
    )
    const title = screen.getByRole("button", { name: "Batch 12" })
    expect(title.closest("h1")).toBeTruthy()
    fireEvent.keyDown(title, { key: "F2" })
    const field = screen.getByRole("textbox", { name: "Rename batch" })
    fireEvent.keyDown(field, { key: "Escape" })
    expect(onBack).not.toHaveBeenCalled()
    expect(onTitleChange).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("button", { name: "Batch 12" }))
    fireEvent.change(screen.getByRole("textbox", { name: "Rename batch" }), { target: { value: "Batch 13" } })
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Rename batch" }), { key: "Enter" })
    expect(onTitleChange).toHaveBeenCalledWith("Batch 13")
  })
})

describe("ActionRailShell secondary size and hints", () => {
  const rail = (extra: Partial<React.ComponentProps<typeof ActionRailShell>> = {}) =>
    render(
      <ActionRailShell
        title="Job 118"
        step={{ title: "Label the shelves" }}
        primary={{ label: "Next picture" }}
        secondary={[
          { label: "Skip" },
          { label: "This one is unusable", hint: "Asks before it marks the picture unusable." },
        ]}
        {...extra}
      >
        <p>Picture</p>
      </ActionRailShell>,
    )
  const rowsOf = () => screen.getAllByRole("button").filter((b) => /Skip|unusable/.test(b.textContent ?? ""))

  it("keeps secondary rows at the control height by default and compact with secondarySize sm", () => {
    rail()
    for (const b of rowsOf()) expect(b.className).toContain("h-(--h-md)")
    cleanup()
    rail({ secondarySize: "sm" })
    for (const b of rowsOf()) {
      // --h-sm is 36 px with a mouse and 44 px on any touch screen (the theme).
      expect(b.className).toContain("h-(--h-sm)")
      expect(b.className).not.toContain("h-(--h-md)")
    }
    expect(screen.getByRole("button", { name: "Next picture" }).className).toContain("h-(--h-lg)")
  })

  it("describes a secondary row with its hint, always, and shows it as a tooltip on focus", async () => {
    rail()
    const row = screen.getByRole("button", { name: "This one is unusable" })
    const described = () => document.getElementById(row.getAttribute("aria-describedby") ?? "")?.textContent
    expect(described()).toBe("Asks before it marks the picture unusable.")
    expect(screen.getByRole("button", { name: "Skip" }).hasAttribute("aria-describedby")).toBe(false)
    fireEvent.focus(row)
    await waitFor(() =>
      expect(document.querySelector("[data-slot=tooltip-content]")?.textContent).toContain(
        "Asks before it marks the picture unusable.",
      ),
    )
    // Open, the tooltip does not take over the description, and is not read a second time.
    expect(described()).toBe("Asks before it marks the picture unusable.")
    expect(document.querySelector("[data-slot=tooltip-content]")!.getAttribute("aria-hidden")).toBe("true")
  })

  it("puts the hint under the label in the phones' menu, keeping the label as the item's name", () => {
    rail()
    fireEvent.pointerDown(screen.getByRole("button", { name: /more/i }), { button: 0, pointerType: "mouse" })
    const item = screen.getByRole("menuitem", { name: "This one is unusable" })
    expect(item.getAttribute("aria-description")).toBe("Asks before it marks the picture unusable.")
    expect(item.textContent).toContain("Asks before it marks the picture unusable.")
  })
})
