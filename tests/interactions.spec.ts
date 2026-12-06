import { expect, test, type Page } from "@playwright/test"

// Pointer and focus states a screenshot of a story at rest cannot show.
const story = (page: Page, id: string) =>
  page.goto(`/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle" })

test.describe("action rail shell column grips (#614)", () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  // [leading grip, panel grip]: opacity, and height in px
  const grips = (page: Page) =>
    page.locator("[data-slot=resizable-grip]").evaluateAll((gs) =>
      gs.map((g) => {
        const c = getComputedStyle(g)
        return [Number(c.opacity), parseFloat(c.height), c.backgroundColor]
      }),
    )
  const settle = (page: Page) => page.waitForTimeout(400) // --motion-base
  const hover = async (page: Page, selector: string) => {
    const box = (await page.locator(selector).last().boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + Math.min(box.height / 2, 120))
    await settle(page)
  }

  test("hidden at rest, shown over the column it resizes, taller on the handle, foreground while dragged", async ({
    page,
  }) => {
    await story(page, "app-shells--action-rail-resizable")
    await settle(page)
    let g = await grips(page)
    expect(g.map(([o]) => o)).toEqual([0, 0])

    await hover(page, "[data-slot=action-rail-panel]")
    expect((await grips(page)).map(([o]) => o)).toEqual([0, 1])

    await hover(page, "[data-slot=action-rail-leading]")
    expect((await grips(page)).map(([o]) => o)).toEqual([1, 0])

    await hover(page, "main")
    expect((await grips(page)).map(([o]) => o)).toEqual([0, 0])

    await hover(page, "[data-slot=resizable-handle]")
    g = await grips(page)
    expect(g[1]![0]).toBe(1)
    expect(g[1]![1]).toBe(48)
    const hoverColour = g[1]![2]

    await page.mouse.down()
    await page.mouse.move(700, 300, { steps: 4 })
    await settle(page)
    g = await grips(page)
    expect(g[1]![0]).toBe(1)
    expect(g[1]![2]).not.toBe(hoverColour)
    await page.mouse.up()
  })

  test("shown on keyboard focus", async ({ page }) => {
    await story(page, "app-shells--action-rail-resizable")
    const handle = page.locator("[data-slot=resizable-handle]").first()
    await handle.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await settle(page)
    const [[opacity, height]] = (await grips(page)) as [number, number][]
    expect([opacity, height]).toEqual([1, 48])
  })
})

test.describe("action rail shell on a touch screen (#614)", () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: true })
  test("the grips always show", async ({ page }) => {
    await story(page, "app-shells--action-rail-resizable")
    await page.waitForTimeout(400)
    const opacity = await page
      .locator("[data-slot=resizable-grip]")
      .evaluateAll((gs) => gs.map((g) => Number(getComputedStyle(g).opacity)))
    expect(opacity).toEqual([1, 1])
  })
})

test("icon-only loading button: one glyph, same size (#615)", async ({ page }) => {
  await story(page, "actions--button-icon-loading")
  await page.waitForTimeout(500) // the spinner's 300 ms delay
  const buttons = await page.locator("button[aria-label]").evaluateAll((bs) =>
    bs.map((b) => {
      const r = b.getBoundingClientRect()
      const shown = [...b.children].filter((c) => getComputedStyle(c).visibility === "visible")
      return { size: `${r.width}x${r.height}`, shown: shown.map((c) => c.getAttribute("role") ?? "icon") }
    }),
  )
  expect(buttons).toEqual([
    { size: "44x44", shown: ["icon"] },
    { size: "44x44", shown: ["status"] },
    { size: "36x36", shown: ["icon"] },
    { size: "36x36", shown: ["status"] },
  ])
})
