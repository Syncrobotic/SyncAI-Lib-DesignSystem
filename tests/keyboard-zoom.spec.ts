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
          inDialog: !!el.closest("[role=dialog],[role=alertdialog]"),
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
      // Elements that keep focus for a moment and hand it on (a focus guard) have no size, and nothing to show.
      if (at.box.width < 2 || at.box.height < 2) continue
      await page.evaluate(() => document.activeElement?.scrollIntoView({ block: "center", inline: "nearest" }))
      const pad = 6
      const box = await page.evaluate((p) => {
        const r = (document.activeElement as HTMLElement).getBoundingClientRect()
        return { x: Math.max(0, r.x - p), y: Math.max(0, r.y - p), width: r.width + 2 * p, height: r.height + 2 * p }
      }, pad)
      const clip = { ...box, width: Math.min(box.width, 422 - box.x), height: Math.min(box.height, 900 - box.y) }
      if (clip.width < 1 || clip.height < 1) continue
      const focused = await page.screenshot({ clip, animations: "disabled", caret: "hide" })
      await page.evaluate(() => {
        const el = document.activeElement as HTMLElement
        ;(window as unknown as { __kz: HTMLElement }).__kz = el
        el.blur()
      })
      const blurred = await page.screenshot({ clip, animations: "disabled", caret: "hide" })
      if (focused.equals(blurred)) problems.push(`no visible focus on ${at.name}`)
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
