// @syncrobotic/auth-invite v0.64.0 · update: npx shadcn add @syncrobotic/auth-invite --overwrite
"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { Avatar, AvatarFallback } from "@/registry/syncrobotic/ui/avatar"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { Field } from "@/registry/syncrobotic/ui/field"
import { IconTile } from "@/registry/syncrobotic/ui/icon-tile"
import { Input } from "@/registry/syncrobotic/ui/input"
import { PageHeader } from "@/registry/syncrobotic/ui/page-header"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"

export type Invitation = {
  from: { name: string; initials?: string }
  /** What it is an invitation to: a site, a project. */
  site: string
  role: string
  /** What the role lets you do, in words. */
  can: string[]
  email: string
  /** ISO 8601. Past `now`, the invitation reads as expired and cannot be accepted. */
  expiresAt: string
}

export type AuthInviteLabels = {
  invited: string
  title: (site: string, role: string) => string
  description: (product: string, email: string) => string
  canTitle: (role: string) => string
  name: string
  nameHint: string
  nameInvalid: string
  accept: string
  decline: string
  expires: (date: string) => string
  expired: (date: string) => string
  joinedTitle: (site: string) => string
  joinedBody: (role: string, from: string) => string
  open: (product: string) => string
  declinedTitle: string
  declinedBody: (from: string) => string
  /** When a code has no line in `errors`. */
  failed: string
  /** Copy per error `code`; the message is never shown. */
  errors: Record<string, string>
  data?: Partial<DataStateLabels>
}

export const defaultAuthInviteLabels: AuthInviteLabels = {
  invited: "invited you",
  title: (site, role) => `Join ${site} as ${role}`,
  description: (product, email) => `In ${product}, as ${email}.`,
  canTitle: (role) => `As ${role} you can`,
  name: "Your name",
  nameHint: "Shown to your team in alarms and logs.",
  nameInvalid: "Enter your name as your team knows it.",
  accept: "Accept and join",
  decline: "Decline",
  expires: (date) => `This invitation expires on ${date}.`,
  expired: (date) => `This invitation expired on ${date}. Ask whoever invited you to send it again.`,
  joinedTitle: (site) => `You have joined ${site}`,
  joinedBody: (role, from) => `You are an ${role}. ${from} can change your role.`,
  open: (product) => `Open ${product}`,
  declinedTitle: "Invitation declined",
  declinedBody: (from) => `${from} will see that you declined. Nothing was shared.`,
  failed: "That did not work. Nothing was changed; try again.",
  errors: {
    INVITATION_EXPIRED: "This invitation has expired. Ask whoever invited you to send it again.",
    INVITATION_EMAIL_MISMATCH: "This invitation is for another email. Sign in with the address it was sent to.",
  },
  data: {
    loading: "Loading the invitation…",
    error: "This invitation did not load",
    errors: { NOT_FOUND: "This invitation does not exist or was revoked. Ask whoever invited you to send a new one." },
  },
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")

export type AuthInviteContentProps = {
  /** The invitation from your server; null until it has loaded. */
  invitation: Invitation | null
  product?: string
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  /** Ask for a name (a new account); false when the person is signed in already. */
  askName?: boolean
  /** Throw an error with a `code` to refuse; the form stays as it was. */
  onAccept: (input: { name?: string }) => Promise<void>
  onDecline?: () => Promise<void>
  /** The button after joining. */
  onOpen?: () => void
  /** Expiry is measured from here; default the browser's clock. */
  now?: Date
  locale?: string
  timeZone?: string
  labels?: Partial<AuthInviteLabels>
  className?: string
}

/**
 * Accepting an invitation from your data: who invited you, to what, what the role lets you do, then one action to
 * join. Expiry through Intl; accept and decline are callbacks, refusals worded by `code`.
 */
export function AuthInviteContent({
  invitation,
  product = "Fleet console",
  state = "ready",
  error,
  onRetry,
  askName = true,
  onAccept,
  onDecline,
  onOpen,
  now,
  locale,
  timeZone,
  labels,
  className,
}: AuthInviteContentProps) {
  const l = { ...defaultAuthInviteLabels, ...labels, errors: { ...defaultAuthInviteLabels.errors, ...labels?.errors } }
  const [name, setName] = React.useState("")
  const [fieldError, setFieldError] = React.useState<string>()
  const [failure, setFailure] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<"accept" | "decline" | null>(null)
  const [outcome, setOutcome] = React.useState<"accepted" | "declined" | null>(null)
  const [clock] = React.useState(() => Date.now())
  const at = now?.getTime() ?? clock
  const date = new Intl.DateTimeFormat(locale ?? "en-GB", { timeZone, day: "numeric", month: "long" })
  // Focus follows the outcome: the field in error once it shows the error, so both are read together; the status once
  // the invitation is answered. Never left on the page body.
  const [attempt, setAttempt] = React.useState(0)
  const form = React.useRef<HTMLFormElement>(null)
  const status = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (attempt)
      form.current?.querySelector<HTMLElement>(":is(input, textarea, select, button)[aria-invalid=true]")?.focus()
  }, [attempt])
  React.useEffect(() => {
    if (outcome) status.current?.focus()
  }, [outcome])

  const say = (e: unknown) => (isStepUpCancelled(e) ? null : (l.errors[errorCodeOf(e) ?? ""] ?? l.failed))

  const accept = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (askName && !name.trim()) {
      setFieldError(l.nameInvalid)
      return setAttempt((n) => n + 1)
    }
    setFieldError(undefined)
    setFailure(null)
    setBusy("accept")
    try {
      await onAccept(askName ? { name: name.trim() } : {})
      setOutcome("accepted")
    } catch (err) {
      setFailure(say(err))
    } finally {
      setBusy(null)
    }
  }

  const decline = async () => {
    if (!onDecline || busy) return
    setFailure(null)
    setBusy("decline")
    try {
      await onDecline()
      setOutcome("declined")
    } catch (err) {
      setFailure(say(err))
    } finally {
      setBusy(null)
    }
  }

  const i = invitation
  const expired = i ? Date.parse(i.expiresAt) <= at : false
  return (
    <main
      className={cn(
        "flex min-h-[var(--app-shell-height,100dvh)] items-center justify-center bg-background p-4",
        className,
      )}
    >
      <div className="flex w-full max-w-sm flex-col gap-6">
        {/* Mounted from the start, empty and out of the flow until the invitation is answered, so its message is announced. */}
        <div
          ref={status}
          role="status"
          tabIndex={-1}
          className={outcome ? "flex animate-appear flex-col gap-4" : "sr-only"}
        >
          {i && outcome === "accepted" && (
            <>
              <IconTile variant="muted">
                <Check aria-hidden="true" />
              </IconTile>
              <PageHeader
                title={l.joinedTitle(i.site)}
                description={l.joinedBody(i.role, i.from.name)}
                className="pb-0"
              />
              <Button size="lg" onClick={onOpen}>
                {l.open(product)}
              </Button>
            </>
          )}
          {i && outcome === "declined" && (
            <PageHeader title={l.declinedTitle} description={l.declinedBody(i.from.name)} className="pb-0" />
          )}
        </div>
        {!outcome && ((state !== "ready" && state !== "stale") || !i) && (
          <DataState
            state={state === "ready" || state === "stale" ? "loading" : state}
            error={error}
            onRetry={onRetry}
            labels={l.data}
          />
        )}
        {/* Ready: the content alone, without the data state's own live region beside the status above. */}
        {!outcome && (state === "ready" || state === "stale") && i && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <Avatar className="size-10">
                <AvatarFallback>{i.from.initials ?? initialsOf(i.from.name)}</AvatarFallback>
              </Avatar>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{i.from.name}</span> {l.invited}
              </p>
            </div>
            <PageHeader
              title={l.title(i.site, i.role)}
              description={l.description(product, i.email)}
              className="pb-0"
            />
            <div className="flex flex-col gap-2 rounded-md bg-card p-4 ring-1 ring-border">
              <span className="text-sm font-medium">{l.canTitle(i.role)}</span>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {i.can.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-foreground" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <Reveal open={!!failure} className="-mt-6">
              {failure && (
                <p role="alert" className="pt-6 text-sm text-danger">
                  {failure}
                </p>
              )}
            </Reveal>
            <form ref={form} noValidate onSubmit={(e) => void accept(e)} className="flex flex-col gap-4">
              {askName && !expired && (
                <Field label={l.name} hint={l.nameHint} error={fieldError}>
                  <Input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
              )}
              {!expired && (
                <Button type="submit" size="lg" loading={busy === "accept"}>
                  {l.accept}
                </Button>
              )}
              {onDecline && (
                <Button type="button" variant="ghost" loading={busy === "decline"} onClick={() => void decline()}>
                  {l.decline}
                </Button>
              )}
            </form>
            <p className={expired ? "text-sm" : "text-xs text-muted-foreground"}>
              {(expired ? l.expired : l.expires)(date.format(new Date(i.expiresAt)))}
            </p>
          </div>
        )}
      </div>
    </main>
  )
}

export const sampleInvitation: Invitation = {
  from: { name: "Mei Lin", initials: "ML" },
  site: "Taoyuan plant",
  role: "Operator",
  can: ["Start, pause and stop missions", "Acknowledge alarms", "See robots and the live map"],
  email: "chen.wei@example.com",
  expiresAt: "2026-11-24T12:00:00Z",
}

/** The clock the sample is written against. */
const sampleNow = new Date("2026-11-20T10:00:00Z")

/** The sample's server: answers after `ms` (running `then`), and never once the block has gone. */
function useSampleReply() {
  const timers = React.useRef(new Set<ReturnType<typeof setTimeout>>())
  React.useEffect(() => {
    const all = timers.current
    return () => all.forEach((t) => clearTimeout(t))
  }, [])
  return (ms: number, then?: () => void) =>
    new Promise<void>((resolve) => {
      const t = setTimeout(() => {
        timers.current.delete(t)
        then?.()
        resolve()
      }, ms)
      timers.current.add(t)
    })
}

/**
 * Accepting an invitation: who invited you, to what, and what the role lets you do, then one field and one action to
 * join. Declining is quiet but always there. This is AuthInviteContent on a sample server.
 */
export function AuthInvite({
  invitation = sampleInvitation,
  product = "Fleet console",
  onAccept,
  onDecline,
}: {
  invitation?: Invitation
  product?: string
  onAccept?: (name: string) => void
  onDecline?: () => void
}) {
  const reply = useSampleReply()
  return (
    <AuthInviteContent
      invitation={invitation}
      product={product}
      now={sampleNow}
      timeZone="Asia/Taipei"
      onAccept={({ name }) => reply(600, () => onAccept?.(name ?? ""))}
      onDecline={() => reply(400, onDecline)}
    />
  )
}
