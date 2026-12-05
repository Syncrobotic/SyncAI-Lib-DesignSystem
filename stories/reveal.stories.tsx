import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Alert, AlertDescription, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import { Button } from "@/registry/syncrobotic/ui/button"
import { AnimatedHeight, Reveal } from "@/registry/syncrobotic/ui/reveal"

const meta: Meta = { title: "Navigation/Reveal" }
export default meta
type S = StoryObj

/** An error that folds open under the buttons and folds shut on Dismiss, keeping its words while it closes. */
function SaveError() {
  const [failure, setFailure] = React.useState<string | null>(null)
  return (
    <div className="flex max-w-md flex-col">
      <div className="flex gap-2">
        <Button onClick={() => setFailure("The robot did not answer within 10 s. Nothing was changed.")}>Save</Button>
      </div>
      <Reveal open={!!failure}>
        {failure && (
          <div className="pt-3">
            <Alert tone="danger">
              <AlertTitle>Could not save</AlertTitle>
              <AlertDescription>{failure}</AlertDescription>
              <Button variant="outline" size="sm" className="mt-2 self-start" onClick={() => setFailure(null)}>
                Dismiss
              </Button>
            </Alert>
          </div>
        )}
      </Reveal>
      <p className="pt-3 text-sm text-muted-foreground">This line moves down and back smoothly.</p>
    </div>
  )
}
export const RevealError: S = { render: () => <SaveError /> }

const zones = ["Dock A", "Dock B", "Aisle 1", "Aisle 2", "Aisle 3", "Loading bay", "Charging", "Quarantine"]

/** A list that shows all or fewer: AnimatedHeight follows the new height instead of snapping to it. */
function ShowAll() {
  const [all, setAll] = React.useState(false)
  return (
    <div className="flex max-w-xs flex-col gap-2">
      <AnimatedHeight>
        <ul className="flex flex-col text-sm">
          {(all ? zones : zones.slice(0, 3)).map((z) => (
            <li key={z} className="flex min-h-(--h-sm) items-center border-b border-border">
              {z}
            </li>
          ))}
        </ul>
      </AnimatedHeight>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => setAll((a) => !a)}>
        {all ? "Show fewer" : `Show all ${zones.length}`}
      </Button>
    </div>
  )
}
export const RevealAnimatedHeight: S = { render: () => <ShowAll /> }
