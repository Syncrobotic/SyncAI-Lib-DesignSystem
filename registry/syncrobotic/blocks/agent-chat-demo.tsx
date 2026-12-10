// @syncrobotic/agent-chat-demo v0.83.0 · update: npx shadcn add @syncrobotic/agent-chat-demo --overwrite
"use client"

import * as React from "react"
import { Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { FleetTable } from "@/registry/syncrobotic/blocks/fleet-table"
import { prefersReducedMotion, useMediaQuery } from "@/registry/syncrobotic/hooks/use-reduced-motion"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/syncrobotic/ui/sheet"
import {
  AgentChatContent,
  type AgentChatContentProps,
  type AgentChatReply,
  type AgentChatTurn,
  sampleAgentChatRespond,
  sampleAgentChatSuggestions,
  sampleAgentChatTurns,
} from "@/registry/syncrobotic/blocks/agent-chat"

// AgentChatContent on sample data in a sample app shell: the agent-chat demo, to see it working or to start a
// prototype. The answers stream from a script on a timer, where your product appends its model's stream.

type Answer = Extract<AgentChatTurn, { role: "assistant" }>

// The script's pace: the first words after this, then a few words (or, under reduced motion, a sentence) per tick.
const FIRST_MS = 400
const TICK_MS = 50
const SENTENCE_MS = 500

export type SampleChatOptions = {
  defaultTurns?: AgentChatTurn[]
  /** The answer to a prompt: the sample's script by default. */
  respond?: (prompt: string) => AgentChatReply
  userName?: string
  assistantName?: string
}

/** The sample's conversation: turns in state, and the script that streams each answer into them. */
function useSampleChat({
  defaultTurns = sampleAgentChatTurns,
  respond = sampleAgentChatRespond,
  userName = sampleUser.name,
  assistantName = "Fleet assistant",
}: SampleChatOptions) {
  const [turns, setTurns] = React.useState(defaultTurns)
  const nextId = React.useRef(0)
  // The answer arriving now: its turn, its timer and how long it has run, so Stop ends it where it is.
  const live = React.useRef<{ id: string; timer: ReturnType<typeof setTimeout> | undefined; elapsed: number } | null>(
    null,
  )
  React.useEffect(
    () => () => {
      clearTimeout(live.current?.timer)
      live.current = null
    },
    [],
  )

  const update = (id: string, change: Partial<Answer>) =>
    setTurns((ts) => ts.map((t) => (t.id === id && t.role === "assistant" ? { ...t, ...change } : t)))

  const play = (id: string, reply: AgentChatReply) => {
    clearTimeout(live.current?.timer)
    const reduced = prefersReducedMotion()
    const parts = reduced ? reply.text.split(/(?<=[.!?:]\s+|\n+)/) : reply.text.split(/(?<=\s)/)
    const step = reduced ? 1 : 3
    const every = reduced ? SENTENCE_MS : TICK_MS
    let shown = 0
    const run = { id, timer: undefined as ReturnType<typeof setTimeout> | undefined, elapsed: 0 }
    live.current = run
    const tick = () => {
      shown = Math.min(parts.length, shown + step)
      run.elapsed = run.elapsed === 0 ? FIRST_MS : run.elapsed + every
      const text = parts.slice(0, shown).join("")
      const done = shown >= parts.length
      update(
        id,
        done
          ? { text, phase: "done", durationMs: run.elapsed, tokens: 380 + Math.round(text.length / 4) }
          : { text, phase: "streaming" },
      )
      if (done) live.current = null
      else run.timer = setTimeout(tick, every)
    }
    run.timer = setTimeout(tick, FIRST_MS)
  }

  const onStop = () => {
    const run = live.current
    if (!run) return
    clearTimeout(run.timer)
    live.current = null
    update(run.id, { phase: "stopped", durationMs: run.elapsed || undefined })
  }

  const onSend = (text: string) => {
    const reply = respond(text)
    const dateTime = new Date().toISOString()
    const n = nextId.current++
    const answer: Answer = {
      id: `a-${n}`,
      role: "assistant",
      name: assistantName,
      dateTime,
      text: "",
      phase: "streaming",
      sources: reply.sources,
      proposal: reply.proposal,
      model: "Large",
    }
    setTurns((ts) => [
      ...ts,
      { id: `q-${n}`, role: "user", name: userName, dateTime, text },
      ...(reply.steps?.length
        ? [{ id: `t-${n}`, role: "tool" as const, name: "Fleet data", dateTime, steps: reply.steps }]
        : []),
      answer,
    ])
    play(answer.id, reply)
  }

  const onRegenerate = (id: string) => {
    const i = turns.findIndex((t) => t.id === id)
    const question = turns
      .slice(0, i)
      .reverse()
      .find((t) => t.role === "user")
    if (!question || question.role !== "user") return
    const reply = respond(question.text)
    update(id, {
      text: "",
      phase: "streaming",
      durationMs: undefined,
      tokens: undefined,
      sources: reply.sources,
      proposal: reply.proposal,
    })
    play(id, reply)
  }

  return { turns, onSend, onStop, onRegenerate }
}

type DemoProps = SampleChatOptions & Omit<AgentChatContentProps, "turns" | "className" | "headingLevel">

/** The sample's conversation in AgentChatContent, its script running the stream. */
function SampleChat({
  defaultTurns,
  respond,
  userName,
  assistantName,
  headingLevel,
  className,
  ...props
}: DemoProps & Pick<AgentChatContentProps, "headingLevel" | "className">) {
  const chat = useSampleChat({ defaultTurns, respond, userName, assistantName })
  return (
    <AgentChatContent
      {...chat}
      suggestions={sampleAgentChatSuggestions}
      {...props}
      headingLevel={headingLevel}
      className={className}
    />
  )
}

// ---------- The two frames ----------

/**
 * A conversation with the fleet's assistant that drafts proposals for a person to approve and never moves a robot, as a
 * page, a side sheet (AgentChatSheet) or content (AgentChatContent). As a page the conversation fills the content area
 * under the top bar, the composer pinned at its foot. New conversation clears it to the suggested prompts.
 */
export function AgentChat({ defaultTurns = sampleAgentChatTurns, ...props }: DemoProps) {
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
      <SampleChat
        key={session}
        {...props}
        defaultTurns={session === 0 ? defaultTurns : []}
        headingLevel={2}
        className="contain-size"
      />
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
}: DemoProps & {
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
        // focus-ring: the sheet takes focus only to keep Tab inside it; the controls in it show their own rings.
        className="max-w-md gap-0 overflow-hidden p-0 outline-none"
        // Not modal: working on the page beside it does not close it.
        onInteractOutside={(e) => {
          if (wide) e.preventDefault()
        }}
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          if (focusOnOpen)
            content.current?.querySelector<HTMLTextAreaElement>("[data-slot=prompt-composer-input]")?.focus()
          // Modal, the page behind is out of reach: focus left there would Tab onto controls the sheet covers.
          else if (!wide) content.current?.focus()
        }}
      >
        <SheetHeader className="flex-row items-start gap-2 border-b border-border py-2 pr-2 pl-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1 py-2">
            <SheetTitle className="text-lg">Fleet assistant</SheetTitle>
            <SheetDescription>
              Reads robots, the schedule and incidents. A person approves anything that moves a robot.
            </SheetDescription>
          </div>
          {/* A visible way out, as in a dialog: 44 px, 8 px in from the corner. Esc closes it too, and the scrim where there is one. */}
          <SheetClose
            aria-label="Close"
            className="flex size-(--h-md) shrink-0 press items-center justify-center rounded-md text-muted-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <X aria-hidden="true" className="size-5" />
          </SheetClose>
        </SheetHeader>
        <SampleChat {...props} headingLevel={3} className="flex-1" />
      </SheetContent>
    </Sheet>
  )
}
