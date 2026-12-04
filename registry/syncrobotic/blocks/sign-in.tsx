// @syncrobotic/sign-in v0.64.0 · update: npx shadcn add @syncrobotic/sign-in --overwrite
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Field } from "@/registry/syncrobotic/ui/field"
import { Input } from "@/registry/syncrobotic/ui/input"
import { PageHeader } from "@/registry/syncrobotic/ui/page-header"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { Separator } from "@/registry/syncrobotic/ui/separator"

export type SignInLabels = {
  title: (product: string) => string
  description: string
  sso: string
  or: string
  email: string
  emailInvalid: string
  send: string
  sentTitle: string
  /** Where the link went and how long it works. */
  sentBody: (email: string) => string
  resend: string
  /** The resend button while it waits: "Send again in 0:27". */
  resendIn: (clock: string) => string
  resent: (email: string) => string
  another: string
  footer: string
  /** When a code has no line in `errors`. */
  failed: string
  /** Copy per error `code` (`error.code` in the API's envelope); the message is never shown. */
  errors: Record<string, string>
}

export const defaultSignInLabels: SignInLabels = {
  title: (product) => `Sign in to ${product}`,
  description: "Use your SYNCROBOTIC account.",
  sso: "Continue with company SSO",
  or: "or",
  email: "Work email",
  emailInvalid: "Enter your work email, e.g. name@example.com",
  send: "Email me a sign-in link",
  sentTitle: "Check your inbox",
  sentBody: (email) => `We sent a sign-in link to ${email}. It works for 15 minutes.`,
  resend: "Send again",
  resendIn: (clock) => `Send again in ${clock}`,
  resent: (email) => `Sent a new link to ${email}.`,
  another: "Use another email",
  footer: "No account? Ask your site admin to invite you.",
  failed: "That did not work. Check the connection and try again.",
  errors: {
    RATE_LIMITED: "Too many sign-in emails in a short time. Wait a minute, then try again.",
    EMAIL_NOT_ALLOWED: "This email cannot sign in here. Use your work email, or ask your site admin.",
  },
}

const clockOf = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

export type SignInContentProps = {
  product?: string
  /** Shows the SSO button: start your SSO redirect here. */
  onSso?: () => Promise<void> | void
  /** Shows the email form: send the link (or code). Throw an error with a `code` to refuse; the form keeps the address. */
  onEmail?: (email: string) => Promise<void>
  /** Shows Send again after a send; default `onEmail`. */
  onResend?: (email: string) => Promise<void>
  /** Seconds Send again waits after each send, as your server enforces it. */
  resendAfter?: number
  labels?: Partial<SignInLabels>
  className?: string
}

/**
 * Sign in with SSO first and an email link as the fallback, from your callbacks: errors under the field by `code`,
 * a confirmation that says where the link went, and Send again after `resendAfter` seconds.
 */
export function SignInContent({
  product = "Fleet console",
  onSso,
  onEmail,
  onResend,
  resendAfter = 30,
  labels,
  className,
}: SignInContentProps) {
  const l = { ...defaultSignInLabels, ...labels, errors: { ...defaultSignInLabels.errors, ...labels?.errors } }
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [ssoError, setSsoError] = React.useState<string>()
  const [sent, setSent] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<"email" | "sso" | "resend" | null>(null)
  const [said, setSaid] = React.useState("")
  const [wait, setWait] = React.useState(0)
  // Focus follows the outcome: the field in error once it shows the error; the status once the link went out; the
  // email field again after "Use another email". Never left on the page body.
  const [attempt, setAttempt] = React.useState(0)
  const form = React.useRef<HTMLFormElement>(null)
  const status = React.useRef<HTMLDivElement>(null)
  const wasSent = React.useRef(false)
  React.useEffect(() => {
    if (attempt)
      form.current?.querySelector<HTMLElement>(":is(input, textarea, select, button)[aria-invalid=true]")?.focus()
  }, [attempt])
  React.useEffect(() => {
    if (sent) status.current?.focus()
    else if (wasSent.current) form.current?.querySelector<HTMLElement>("input")?.focus()
    wasSent.current = !!sent
  }, [sent])
  React.useEffect(() => {
    if (wait <= 0) return
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000)
    return () => window.clearTimeout(t)
  }, [wait])

  const say = (e: unknown) => (isStepUpCancelled(e) ? undefined : (l.errors[errorCodeOf(e) ?? ""] ?? l.failed))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!onEmail || busy) return
    const value = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setError(l.emailInvalid)
      return setAttempt((n) => n + 1)
    }
    setError(undefined)
    setBusy("email")
    try {
      await onEmail(value)
      setSaid("")
      setWait(resendAfter)
      setSent(value)
    } catch (err) {
      const message = say(err)
      if (message) {
        setError(message)
        setAttempt((n) => n + 1)
      }
    } finally {
      setBusy(null)
    }
  }

  const resend = async () => {
    const send = onResend ?? onEmail
    if (!sent || !send || wait > 0 || busy) return
    setBusy("resend")
    try {
      await send(sent)
      setWait(resendAfter)
      setSaid(l.resent(sent))
    } catch (err) {
      setSaid(say(err) ?? "")
    } finally {
      setBusy(null)
    }
  }

  const sso = async () => {
    if (!onSso || busy) return
    setSsoError(undefined)
    setBusy("sso")
    try {
      await onSso()
    } catch (err) {
      setSsoError(say(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <main
      className={cn(
        "flex min-h-[var(--app-shell-height,100dvh)] items-center justify-center bg-background p-4",
        className,
      )}
    >
      <div className="flex w-full max-w-sm flex-col gap-6">
        <PageHeader title={l.title(product)} description={l.description} className="pb-0" />

        {/* Mounted from the start, empty until the link is sent, so its message is announced when it arrives. Hidden
            (out of the flow) while empty, so the column's gap is unchanged. */}
        <div
          ref={status}
          role="status"
          tabIndex={-1}
          className={sent ? "flex animate-appear flex-col gap-2 rounded-md bg-card p-4 ring-1 ring-border" : "sr-only"}
        >
          {sent && (
            <>
              <span className="font-medium">{l.sentTitle}</span>
              <span className="text-sm text-muted-foreground">{l.sentBody(sent)}</span>
              {said && <span className="text-sm">{said}</span>}
              <span className="flex flex-wrap gap-2">
                {(onResend ?? onEmail) && (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={wait > 0}
                    loading={busy === "resend"}
                    onClick={() => void resend()}
                  >
                    {/* The countdown is the button's own text, not announced every second. */}
                    {wait > 0 ? <span className="tabular-nums">{l.resendIn(clockOf(wait))}</span> : l.resend}
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => setSent(null)}>
                  {l.another}
                </Button>
              </span>
            </>
          )}
        </div>
        {!sent && (
          <>
            {onSso && (
              <div className="flex flex-col gap-2">
                <Button size="lg" loading={busy === "sso"} onClick={() => void sso()}>
                  {l.sso}
                </Button>
                <Reveal open={!!ssoError} className="-mt-2">
                  {ssoError && (
                    <p role="alert" className="pt-2 text-sm text-danger">
                      {ssoError}
                    </p>
                  )}
                </Reveal>
              </div>
            )}
            {onSso && onEmail && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <Separator className="flex-1" />
                {l.or}
                <Separator className="flex-1" />
              </div>
            )}
            {onEmail && (
              <form ref={form} noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
                <Field label={l.email} error={error}>
                  <Input
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Field>
                <Button type="submit" variant={onSso ? "secondary" : "primary"} size="lg" loading={busy === "email"}>
                  {l.send}
                </Button>
              </form>
            )}
          </>
        )}

        <p className="text-xs text-muted-foreground">{l.footer}</p>
      </div>
    </main>
  )
}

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
 * Sign in to an internal tool with company SSO first and an email link as the fallback: one column, errors under the
 * field, a confirmation that says where the link went. This is SignInContent on a sample server.
 */
export function SignIn({
  product = "Fleet console",
  onSignIn,
}: {
  product?: string
  onSignIn?: (method: "sso" | "email", email?: string) => void
}) {
  const reply = useSampleReply()
  return (
    <SignInContent
      product={product}
      onSso={() => onSignIn?.("sso")}
      onEmail={(email) => reply(600, () => onSignIn?.("email", email))}
      onResend={() => reply(600)}
    />
  )
}
