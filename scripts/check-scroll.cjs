// A link followed from far down a docs page opens the next page at its top, and the navigation marks the page it went to:
// from the sidebar within an area, from the header to another area, and from the phone drawer after switching areas
// (which fetches /nav.json). The router scrolls to the first changed segment it can measure, and the sidebar slot measures
// nothing (SidebarSlot, display: contents), so that is the page; this fails if a Next.js upgrade or the slot changes it.
// Needs the site:
//   npm run build && npm start   then   node scripts/check-scroll.cjs   (SITE=http://localhost:3000 by default)
const { chromium } = require("playwright")
const SITE = process.env.SITE || "http://localhost:3000"
const exe = process.env.PW_CHROMIUM_PATH

/** @typedef {import('playwright').Page} Page */

/** @param {Page} p @param {string} path */
async function scrolledDown(p, path) {
  await p.goto(SITE + path, { waitUntil: "networkidle" })
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await p.waitForFunction(() => window.scrollY > 1500)
}

/** @param {Page} p @param {string} path */
async function arrivedAtTop(p, path) {
  await p.waitForURL(SITE + path)
  await p.locator("main h1").first().waitFor()
  // The router scrolls once the new page has committed; a page that kept the old scroll never gets to 0.
  await p
    .waitForFunction(() => window.scrollY === 0, null, { timeout: 5000 })
    .catch(async () => {
      throw new Error(`${path} opened at scrollY ${await p.evaluate(() => window.scrollY)}, not at its top`)
    })
}

/** @param {Page | import('playwright').Locator} within @param {string} nav @param {string} path */
async function marked(within, nav, path) {
  await within.locator(`nav[aria-label="${nav}"] a[href="${path}"][aria-current="page"]`).waitFor({ timeout: 5000 })
}

/** @type {[string, (p: Page) => Promise<void>][]} */
const cases = [
  [
    "sidebar, same area",
    async (p) => {
      await scrolledDown(p, "/docs/upgrading")
      await p.locator('nav[aria-label="Docs navigation"] a[href="/docs/tokens"]').click()
      await arrivedAtTop(p, "/docs/tokens")
      await marked(p, "Docs navigation", "/docs/tokens")
      // A component page to another, the area with the longest pages.
      await scrolledDown(p, "/docs/components/data-grid")
      await p.locator('nav[aria-label="Components navigation"] a[href="/docs/components/sortable"]').click()
      await arrivedAtTop(p, "/docs/components/sortable")
      await marked(p, "Components navigation", "/docs/components/sortable")
    },
  ],
  [
    "header, another area",
    async (p) => {
      await scrolledDown(p, "/docs/upgrading")
      await p.locator('nav[aria-label="Main"] a[href="/docs/components"]').click()
      await arrivedAtTop(p, "/docs/components")
      await marked(p, "Main", "/docs/components")
      await marked(p, "Components navigation", "/docs/components")
    },
  ],
  [
    "phone drawer, another area",
    async (p) => {
      await p.setViewportSize({ width: 375, height: 800 })
      // The other areas' pages: asked for once a phone's page is idle, or when the drawer's button is touched.
      const nav = p.waitForResponse((r) => r.url() === SITE + "/nav.json" && r.ok())
      await scrolledDown(p, "/docs/upgrading")
      await p.getByRole("button", { name: "Open navigation" }).click()
      await nav
      const drawer = p.getByRole("dialog", { name: "Navigation" })
      await drawer.getByRole("tab", { name: "Components" }).click()
      await drawer.getByRole("tabpanel", { name: "Components" }).locator('a[href="/docs/components/sortable"]').click()
      await arrivedAtTop(p, "/docs/components/sortable")
      await drawer.waitFor({ state: "hidden" })
      await p.getByRole("button", { name: "Open navigation" }).click()
      await marked(drawer, "Components navigation", "/docs/components/sortable")
    },
  ],
]

;(async () => {
  const b = await chromium.launch(exe ? { executablePath: exe } : {})
  const failed = []
  for (const [name, run] of cases) {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } })
    try {
      await run(p)
      console.log(`ok  ${name}`)
    } catch (e) {
      failed.push(name)
      console.error(`FAIL  ${name}\n  ${e instanceof Error ? e.message.split("\n")[0] : e}`)
    }
    await p.close()
  }
  await b.close()
  if (failed.length) process.exit(1)
  console.log("Scroll check passed: each link opens its page at the top, marked in the navigation")
})()
