import registry from "../registry.json"

// A block's demo installs apart from it, as <block>-demo: the content on sample data in the app shell. The docs fold it
// into the block's own section (a second install command, its file in the Code panel), so it has no page, preview, card or
// index line of its own.

const names = new Set(registry.items.map((i) => i.name))

/** The block a `-demo` item belongs to, or undefined for any other item. */
export const demoParent = (name: string) =>
  name.endsWith("-demo") && names.has(name.slice(0, -"-demo".length)) ? name.slice(0, -"-demo".length) : undefined

/** A block's demo item, if it has one. */
export const demoOf = (name: string) => (names.has(`${name}-demo`) ? `${name}-demo` : undefined)

/** Every block with a demo item, in registry order. */
export const demoBlocks = registry.items.filter((i) => demoOf(i.name)).map((i) => i.name)
