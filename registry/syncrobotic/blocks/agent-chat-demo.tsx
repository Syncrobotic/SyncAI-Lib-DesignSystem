// @syncrobotic/agent-chat-demo v0.61.0 · update: npx shadcn add @syncrobotic/agent-chat-demo --overwrite
"use client"

import * as React from "react"
import { Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { FleetTable } from "@/registry/syncrobotic/blocks/fleet-table"
import { useMediaQuery } from "@/registry/syncrobotic/hooks/use-reduced-motion"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/registry/syncrobotic/ui/sheet"
import { AgentChatContent, type AgentChatContentProps, sampleAgentChatTurns } from "@/registry/syncrobotic/blocks/agent-chat"

// AgentChatContent on sample data in a sample app shell: the agent-chat demo, to see it working or to start a
// prototype.

// ---------- The two frames ----------

/**
 * A conversation with the fleet's assistant that drafts proposals for a person to approve and never moves a robot, as a
 * page, a side sheet (AgentChatSheet) or content (AgentChatContent). As a page the conversation fills the content area
 * under the top bar, the composer pinned at its foot. New conversation clears it to the suggested prompts.
 */
export function AgentChat({ defaultTurns = sampleAgentChatTurns, ...props }: Omit<AgentChatContentProps, "className" | "headingLevel">) {
  const [session, setSession] = React.useState(0)
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#agents"
      title="Fleet assistant"
      user={sampleUser}
      bleed
      actions={
        <Button size="sm" variant="secondary" onClick={() => setSession((n) => n + 1)}>
          New conversation
        </Button>
      }
    >
      {/* Size containment: the conversation takes the content area's height and scrolls inside it, instead of growing the
          area (a scrolling <main>) to the length of the conversation. */}
      <AgentChatContent key={session} {...props} defaultTurns={session === 0 ? defaultTurns : []} headingLevel={2} className="contain-size" />
    </AppShell>
  )
}

// Wide enough for the page and the copilot side by side.
const WIDE = "(min-width: 64rem)"
/**
 * The same assistant as a copilot: Ask the assistant in a console page's top bar opens the conversation in a sheet on the
 * right. From 1024 px the sheet is not modal and the page makes room beside it, so the table stays in use while the
 * person asks about it; narrower, it covers the page and is modal.
 */
export function AgentChatSheet({
  defaultOpen,
  focusOnOpen = true,
  ...props
}: Omit<AgentChatContentProps, "className" | "headingLevel"> & {
  defaultOpen?: boolean
  /** false for previews that open on load, so the page around them keeps its focus. */
  focusOnOpen?: boolean
}) {
  const content = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(defaultOpen ?? false)
  const wide = useMediaQuery(WIDE)
  return (
    <Sheet open={open} onOpenChange={setOpen} modal={!wide}>
      {/* Beside the page on a wide screen: the page gives up the sheet's width and its 8 px gutter. */}
      <div
        className={cn(
          "[--copilot-room:calc(28rem+var(--spacing)*2)] motion-safe:transition-[padding] motion-safe:duration-(--motion-sheet) motion-safe:ease-(--ease-standard)",
          open && wide && "pr-(--copilot-room)",
        )}
      >
        <AppShell
          product="Fleet console"
          nav={sampleNav}
          current="#robots"
          title="Robots"
          user={sampleUser}
          actions={
            <SheetTrigger asChild>
              <Button size="sm" variant="secondary">
                <Sparkles aria-hidden="true" />
                Ask the assistant
              </Button>
            </SheetTrigger>
          }
        >
          <FleetTable />
        </AppShell>
      </div>
      <SheetContent
        ref={content}
        side="end"
        // The conversation scrolls inside; the sheet itself does not. 28 rem: below 42, every turn starts at the start.
        className="max-w-md gap-0 overflow-hidden p-0"
        // Not modal: working on the page beside it does not close it.
        onInteractOutside={(e) => {
          if (wide) e.preventDefault()
        }}
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          if (focusOnOpen) content.current?.querySelector<HTMLTextAreaElement>("[data-slot=prompt-composer-input]")?.focus()
        }}
      >
        <SheetHeader className="flex-row items-start gap-2 border-b border-border py-2 pr-2 pl-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1 py-2">
            <SheetTitle className="text-lg">Fleet assistant</SheetTitle>
            <SheetDescription>Reads robots, the schedule and incidents. A person approves anything that moves a robot.</SheetDescription>
          </div>
          {/* A visible way out, as in a dialog: 44 px, 8 px in from the corner. Esc closes it too, and the scrim where there is one. */}
          <SheetClose
            aria-label="Close"
            className="press flex size-(--h-md) shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <X aria-hidden="true" className="size-5" />
          </SheetClose>
        </SheetHeader>
        <AgentChatContent {...props} headingLevel={3} className="flex-1" />
      </SheetContent>
    </Sheet>
  )
}
