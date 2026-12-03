import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { InlineEdit } from "@/registry/syncrobotic/ui/inline-edit"

const meta: Meta = { title: "Inputs/Inline edit" }
export default meta
type S = StoryObj

// A page title: InlineEdit takes the heading's type, so the field opens where the words were; -mx-2 keeps them in line.
function Title() {
  const [name, setName] = React.useState("Warehouse B · night shift")
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <h1 className="-mx-2 text-xl font-bold">
        <InlineEdit value={name} onChange={setName} label="Rename dataset" className="text-xl font-bold" />
      </h1>
      <p className="text-sm text-muted-foreground">Click the title, or Tab to it and press Enter or F2.</p>
    </div>
  )
}
export const InlineEditTitle: S = { render: () => <Title /> }

// A card's title at 14 px medium: the same part at the type of the text around it.
function CardTitle() {
  const [name, setName] = React.useState("Forklift 07")
  return (
    <div className="flex w-full max-w-sm flex-col gap-1 rounded-md bg-card p-4 ring-1 ring-border">
      <h2 className="-mx-2 text-sm font-medium">
        <InlineEdit value={name} onChange={setName} label="Rename robot" className="text-sm font-medium" />
      </h2>
      <p className="text-sm text-muted-foreground">Docked · 82 % battery</p>
    </div>
  )
}
export const InlineEditCardTitle: S = { render: () => <CardTitle /> }
