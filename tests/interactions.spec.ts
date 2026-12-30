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

// #619, #620, #621: an edge fades only while content is hidden past it, and the header stays put.
const mask = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const c = getComputedStyle(el)
      return c.maskImage !== "none" ? c.maskImage : c.webkitMaskImage
    })
const scrollTo = (page: Page, selector: string, where: "middle" | "end") =>
  page
    .locator(selector)
    .first()
    .evaluate((el, w) => {
      el.scrollTop = w === "end" ? el.scrollHeight : (el.scrollHeight - el.clientHeight) / 2
    }, where)

for (const { name, id, body, head } of [
  {
    name: "SheetBody",
    id: "overlays--sheet-scrolling-body-open",
    body: "[data-slot=sheet-body]",
    head: "[data-slot=sheet-content] h2",
  },
  {
    name: "DialogBody",
    id: "overlays--dialog-scrolling-body-open",
    body: "[data-slot=dialog-body]",
    head: "[data-slot=dialog-content] h2",
  },
]) {
  test(`${name}: scrolls under a fixed title, fading only the edges that hide rows`, async ({ page }) => {
    await page.setViewportSize({ width: 422, height: 600 })
    await story(page, id)
    const region = page.locator(body)
    await expect(region).toBeVisible()
    const title = await page.locator(head).boundingBox()
    // At the top: only the bottom fades, and it is a Tab stop because it scrolls.
    expect(await region.getAttribute("tabindex")).toBe("0")
    const top = await region.evaluate((el) => getComputedStyle(el).getPropertyValue("--fade-start").trim())
    const bottom = await region.evaluate((el) => getComputedStyle(el).getPropertyValue("--fade-end").trim())
    expect([top, bottom]).toEqual(["0rem", "1.5rem"])
    await scrollTo(page, body, "end")
    await page.waitForTimeout(100)
    expect(
      await region.evaluate((el) =>
        ["--fade-start", "--fade-end"].map((v) => getComputedStyle(el).getPropertyValue(v).trim()),
      ),
    ).toEqual(["1.5rem", "0rem"])
    expect(await page.locator(head).boundingBox()).toEqual(title)
    // The content fits inside the screen: the sheet or dialog itself does not scroll.
    const outer = await region.evaluate((el) => {
      const c = el.parentElement!
      return c.scrollHeight - c.clientHeight
    })
    expect(outer).toBeLessThanOrEqual(1)
  })
}

test("Table maxHeight: the header stays put while rows scroll, the top fade starts under it (#620)", async ({
  page,
}) => {
  await story(page, "display--table-scrolling-rows")
  const box = "[data-slot=table-container]"
  const head = page.locator(box).first().locator("thead th").first()
  const before = await head.boundingBox()
  const h = await page
    .locator(box)
    .first()
    .locator("thead")
    .evaluate((el) => el.getBoundingClientRect().height)
  // Computed masks use rgba(0, 0, 0, 0) for transparent. The top fade is "solid header, clear at its foot, then rows".
  const state = async () => {
    const m = await mask(page, box)
    return { top: m.includes(`rgba(0, 0, 0, 0) ${h}px`), bottom: m.endsWith("rgba(0, 0, 0, 0))") }
  }
  expect(await state()).toEqual({ top: false, bottom: true })
  await scrollTo(page, box, "middle")
  await page.waitForTimeout(100)
  expect(await head.boundingBox()).toEqual(before)
  expect(await state()).toEqual({ top: true, bottom: true })
  await scrollTo(page, box, "end")
  await page.waitForTimeout(100)
  expect(await state()).toEqual({ top: true, bottom: false })
  expect(await head.boundingBox()).toEqual(before)
  await expect(page.locator(box).first()).toHaveAttribute("tabindex", "0")
})

test.describe("action rail column body (#619)", () => {
  test.use({ viewport: { width: 1440, height: 560 } })
  test("fades the edges that hide rows, and only those", async ({ page }) => {
    await story(page, "app-shells--action-rail-resizable")
    const body = "[data-slot=action-rail-leading] [data-slot=action-rail-column-body]"
    const fadesAt = () =>
      page
        .locator(body)
        .evaluate((el) => ["--fade-start", "--fade-end"].map((v) => getComputedStyle(el).getPropertyValue(v).trim()))
    expect(await fadesAt()).toEqual(["0rem", "1.5rem"])
    await scrollTo(page, body, "middle")
    await page.waitForTimeout(100)
    expect(await fadesAt()).toEqual(["1.5rem", "1.5rem"])
    await scrollTo(page, body, "end")
    await page.waitForTimeout(100)
    expect(await fadesAt()).toEqual(["1.5rem", "0rem"])
  })
})

test("loading in place: the width and the label's place never change, one glyph at a time (#639)", async ({ page }) => {
  await story(page, "actions--button-loading-in-place")
  await page.waitForTimeout(500) // the spinner's 300 ms delay
  const pairs = await page.locator("button[data-pair]").evaluateAll((bs) =>
    bs.map((b) => {
      const text = [...b.querySelectorAll("*"), b]
        .flatMap((e) => [...e.childNodes])
        .find((n) => n.nodeType === 3 && n.textContent!.trim())!
      const range = document.createRange()
      range.selectNodeContents(text)
      const bx = b.getBoundingClientRect()
      const glyphs = [...b.querySelectorAll("svg")].filter((s) => getComputedStyle(s).visibility === "visible")
      return {
        kind: b.getAttribute("data-pair"),
        loading: b.getAttribute("aria-busy") === "true",
        width: bx.width,
        textX: range.getBoundingClientRect().x - bx.x,
        textShown: getComputedStyle(text.parentElement!).visibility === "visible",
        glyphs: glyphs.map((s) => s.getAttribute("role") ?? "icon"),
      }
    }),
  )
  expect(pairs).toHaveLength(12)
  for (let i = 0; i < pairs.length; i += 2) {
    const [rest, busy] = [pairs[i]!, pairs[i + 1]!]
    expect(busy.loading).toBe(true)
    expect(busy.width).toBe(rest.width)
    expect(busy.textX).toBe(rest.textX)
    if (rest.kind === "icon") {
      expect([rest.glyphs, busy.glyphs]).toEqual([["icon"], ["status"]])
      expect(busy.textShown).toBe(true)
    } else {
      expect([rest.glyphs, busy.glyphs]).toEqual([[], ["status"]])
      expect(busy.textShown).toBe(false)
    }
  }
})

test.describe("calendar range fill (#762)", () => {
  test.use({ viewport: { width: 1280, height: 900 } })

  test("a range's fill has no square corner: at its ends, at every row's ends and beside the hidden days of two months (#762)", async ({
    page,
  }) => {
    await story(page, "inputs-calendar--calendar-two-months")
    // Every side of a filled day where the fill stops (no filled day beside it) must be rounded.
    const square = await page.locator("[data-slot=calendar] table").evaluateAll((tables) =>
      tables.flatMap((t) =>
        [...t.querySelectorAll("tr")].flatMap((tr) => {
          const cells = [...tr.children] as HTMLElement[]
          const filled = (c?: HTMLElement) =>
            !!c && !c.classList.contains("invisible") && getComputedStyle(c).backgroundColor !== "rgba(0, 0, 0, 0)"
          return cells.flatMap((c, i) => {
            if (!filled(c)) return []
            const s = getComputedStyle(c)
            const out: string[] = []
            if (!filled(cells[i - 1]) && parseFloat(s.borderTopLeftRadius) === 0) out.push(`${c.textContent} left`)
            if (!filled(cells[i + 1]) && parseFloat(s.borderTopRightRadius) === 0) out.push(`${c.textContent} right`)
            return out
          })
        }),
      ),
    )
    expect(square).toEqual([])
  })
})
