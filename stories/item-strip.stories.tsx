import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { itemStripLabels } from "@/registry/syncrobotic/lib/labels-zh-tw"
import { ItemStrip, type ItemStripItem, type ItemStripState } from "@/registry/syncrobotic/ui/item-strip"

const meta: Meta = { title: "Navigation/Item strip" }
export default meta
type S = StoryObj

const questions = [
  "Is the door open?",
  "Is anyone in the aisle?",
  "Is the pallet wrapped?",
  "Is the label readable?",
  "Is the forklift parked?",
  "Is the floor wet?",
  "Is the light on?",
  "Is the gate closed?",
  "Is the shelf full?",
  "Is the robot docked?",
  "Is the box damaged?",
  "Is the path clear?",
]
// Deterministic, so screenshots never move: done, then a changed one now and then, the rest not started.
const states = (n: number, done: number): ItemStripState[] =>
  Array.from({ length: n }, (_, i) => (i >= done ? "untouched" : i % 4 === 2 ? "changed" : "done"))

function Demo({
  items,
  start,
  ...props
}: { items: ItemStripItem[]; start: number } & Partial<React.ComponentProps<typeof ItemStrip>>) {
  const [current, setCurrent] = React.useState(items[start]!.key)
  return <ItemStrip items={items} current={current} onCurrentChange={setCurrent} {...props} />
}

const twelve = questions.map((q, i): ItemStripItem => ({
  key: `q${i + 1}`,
  label: `Q${i + 1} · ${q}`,
  state: states(12, 7)[i],
}))

/** Twelve questions on one picture: seven answered, two of them changed from the pre-label, the fourth open. */
export const ItemStripDefault: S = {
  render: () => (
    <Demo
      items={twelve}
      start={3}
      labels={{ position: (n, total) => `Question ${n} / ${total}` }}
      keys={{ previous: "ArrowUp", next: "ArrowDown", previousLabel: "↑", nextLabel: "↓" }}
    />
  ),
}

/** Two items: the arrows stay at the ends and the two segments share the row, so it never hugs one side. */
export const ItemStripTwo: S = {
  render: () => (
    <Demo
      items={[
        { key: "detect", label: "Detect · forklift", state: "done" },
        { key: "segment", label: "Segment · floor" },
      ]}
      start={1}
    />
  ),
}

/** Fifty items in the same height: thin segments, still one Tab stop. */
export const ItemStripMany: S = {
  render: () => (
    <Demo
      items={states(50, 31).map((state, i) => ({ key: `i${i + 1}`, label: `Box ${i + 1}`, state }))}
      start={31}
      labels={{ position: (n, total) => `Box ${n} / ${total}` }}
    />
  ),
}

/** Traditional Chinese labels from labels-zh-tw. */
export const ItemStripZhTw: S = {
  render: () => (
    <Demo
      items={twelve.map((it, i) => ({ ...it, label: `問題 ${i + 1}` }))}
      start={3}
      labels={{ ...itemStripLabels, position: (n, total) => `問題 ${n} / ${total}` }}
      locale="zh-TW"
    />
  ),
}
