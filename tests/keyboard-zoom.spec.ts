import { expect, test } from "@playwright/test"
import { openStory, stories } from "./story"

// The two parts of the manual accessibility matrix (#36) a browser can check on every story by itself. Screen readers
// still need a person. One theme is enough: neither check depends on colour.

// WCAG 2.4.7 and 2.1.2: Tab through the story. Every stop must look different focused than not, and focus must move.
const STOPS = 12
for (const s of stories) {
  test(`keyboard · ${s.id}`, async ({ page }) => {
    await openStory(page, s.id, "dark")
    await page.clock.resume()
    // The browser's own screenshot: Playwright's (with its caret and animation styles) blurs a checkbox in the page
    // editor while it shoots, so both pictures would be unfocused.
    const cdp = await page.context().newCDPSession(page)
    const shot = async () => (await cdp.send("Page.captureScreenshot")).data
    const problems: string[] = []
    let first: string | null = null
    let last: string | null = null
    for (let i = 0; i < STOPS; i++) {
      await page.keyboard.press("Tab")
      const at = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null
        if (!el || el === document.body) return null
        const r = el.getBoundingClientRect()
        const name = `${el.tagName.toLowerCase()}${el.getAttribute("data-slot") ? `[data-slot=${el.getAttribute("data-slot")}]` : ""}${el.getAttribute("aria-label") ? ` "${el.getAttribute("aria-label")}"` : el.textContent?.trim() ? ` "${el.textContent.trim().slice(0, 30)}"` : ""}`
        const path: number[] = []
        for (let n: Element | null = el; n?.parentElement; n = n.parentElement)
          path.unshift([...n.parentElement.children].indexOf(n))
        return {
          name,
          key: path.join("."),
          box: { x: r.x, y: r.y, width: r.width, height: r.height },
          // In a menu Tab does not move between items (the arrow keys do), so staying put is not a trap.
          inDialog: !!el.closest("[role=dialog],[role=alertdialog],[role=menu],[role=menubar]"),
          text:
            el.isContentEditable ||
            el instanceof HTMLTextAreaElement ||
            (el instanceof HTMLInputElement &&
              !["checkbox", "radio", "button", "submit", "range", "color", "file"].includes(el.type)) ||
            el.getAttribute("tabindex") === "-1",
        }
      })
      if (!at) break
      if (at.key === last && !at.inDialog) {
        problems.push(`focus is stuck on ${at.name}`)
        break
      }
      if (at.key === first) break // went round: every stop seen
      first ??= at.key
      last = at.key
      // Elements that keep focus for a moment and hand it on (a focus guard) have no size; a text field shows its caret.
      if (at.box.width < 2 || at.box.height < 2 || at.text) continue
      await page.evaluate(() => document.activeElement?.scrollIntoView({ block: "center", inline: "nearest" }))
      // The whole viewport, not the element's box: a card or a row often draws the ring for a link inside it.
      const focused = await shot()
      await page.evaluate(() => {
        const el = document.activeElement as HTMLElement
        ;(window as unknown as { __kz: HTMLElement }).__kz = el
        el.blur()
      })
      const blurred = await shot()
      if (focused === blurred) problems.push(`no visible focus on ${at.name}`)
      await page.evaluate(() => (window as unknown as { __kz: HTMLElement }).__kz.focus())
    }
    expect(problems).toEqual([])
  })
}

// WCAG 1.4.10 and 1.4.4: at 200 % zoom a 640 px window is 320 CSS px wide. The page must not scroll sideways there;
// wide content (a table, a map, code) scrolls inside its own box instead.
for (const s of stories) {
  test(`zoom 200% · ${s.id}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openStory(page, s.id, "dark")
    const wide = await page.evaluate(() => {
      const root = document.documentElement
      if (root.scrollWidth <= root.clientWidth + 1) return []
      // The outermost elements that stick out past the right edge: where the overflow starts.
      const out = [...document.querySelectorAll("#storybook-root *, body > *")].filter(
        (el) => el.getBoundingClientRect().right > root.clientWidth + 1,
      )
      return out
        .filter((el) => !out.some((o) => o !== el && o.contains(el)))
        .slice(0, 3)
        .map(
          (el) =>
            `${el.tagName.toLowerCase()}${el.getAttribute("data-slot") ? `[data-slot=${el.getAttribute("data-slot")}]` : ""} ${Math.round(el.getBoundingClientRect().right)}px`,
        )
    })
    expect(wide, "the page scrolls sideways at 320 px").toEqual([])
  })
}
