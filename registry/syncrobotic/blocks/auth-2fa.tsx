// @syncrobotic/auth-2fa v0.85.0 · update: npx shadcn add @syncrobotic/auth-2fa --overwrite
"use client"

import * as React from "react"
import { CircleAlert, Fingerprint } from "lucide-react"
import { cn } from "@/lib/utils"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Checkbox } from "@/registry/syncrobotic/ui/checkbox"
import { ChoiceField } from "@/registry/syncrobotic/ui/choice-field"
import { Field } from "@/registry/syncrobotic/ui/field"
import { Input } from "@/registry/syncrobotic/ui/input"
import { PageHeader } from "@/registry/syncrobotic/ui/page-header"
import { InputOTP, InputOTPGroup, InputOTPSlot, REGEXP_ONLY_DIGITS } from "@/registry/syncrobotic/ui/input-otp"
import { Separator } from "@/registry/syncrobotic/ui/separator"

export type TwoFactorMethod = "app" | "recovery"

/** What your server said about a code. `retryAfter` is in seconds. */
export type TwoFactorResult =
  | { ok: true }
  | { ok: false; reason: "wrong"; attemptsLeft?: number }
  | { ok: false; reason: "locked"; retryAfter: number }

/** What is sent to your server. `rememberBrowser` asks it to trust this browser (a request field may be named otherwise). */
export type TwoFactorInput = { code: string; method: TwoFactorMethod; rememberBrowser: boolean }

export type AuthTwoFactorLabels = {
  title: Record<TwoFactorMethod, string>
  description: { app: (product: string) => string; recovery: string }
  /** After the description: whose code is asked for. */
  signingInAs: (email: React.ReactNode) => React.ReactNode
  code: string
  codeShort: string
  recovery: string
  recoveryHint: string
  recoveryPlaceholder: string
  recoveryInvalid: string
  remember: (days: number) => string
  rememberHint: string
  verify: string
  /** On the button while sign-in is paused: "Try again in 4:59". */
  tryAgainIn: (clock: string) => string
  switchTo: Record<TwoFactorMethod, string>
  wrong: Record<TwoFactorMethod, string>
  /** After a wrong code: "2 tries left." */
  triesLeft: (n: number) => string
  /** Said once when sign-in pauses; `seconds` until it opens again. */
  locked: (seconds: number) => string
  verified: (product: string) => string
  or: string
  passkey: string
  passkeyWaiting: string
  noPasskey: (product: string) => string
  lost: string
  back: string
  /** A check that got no answer: not a wrong code. */
  failed: string
  /** Copy per error `code`; the message is never shown. */
  errors: Record<string, string>
}

const inWords = (s: number) =>
  s >= 90 ? `${Math.ceil(s / 60)} minutes` : s > 60 ? "a minute and a half" : s === 60 ? "a minute" : `${s} seconds`

export const defaultAuthTwoFactorLabels: AuthTwoFactorLabels = {
  title: { app: "Enter your 2FA code", recovery: "Use a recovery code" },
  description: {
    app: (product) => `Open your authenticator app and enter the code for ${product}.`,
    recovery: "Each recovery code works once.",
  },
  signingInAs: (email) => <>Signing in as {email}.</>,
  code: "6-digit code",
  codeShort: "Enter all 6 digits.",
  recovery: "Recovery code",
  recoveryHint: "One of the 10 codes you saved when you set up 2FA.",
  recoveryPlaceholder: "XXXX-XXXX",
  recoveryInvalid: "A recovery code is 8 letters and numbers, like 7KQ2-MV9T.",
  remember: (days) => `Remember this browser for ${days} days`,
  rememberHint: "Not on a shared or public computer.",
  verify: "Verify and sign in",
  tryAgainIn: (clock) => `Try again in ${clock}`,
  switchTo: { app: "Use the code from your app", recovery: "Use a recovery code instead" },
  wrong: {
    app: "That code did not match. Codes change every 30 seconds; enter the one showing now.",
    recovery: "That recovery code did not match, or it was used already.",
  },
  triesLeft: (n) => (n === 1 ? "1 try left." : `${n} tries left.`),
  locked: (s) => `Too many wrong codes. To keep your account safe, sign-in is paused; try again in ${inWords(s)}.`,
  verified: (product) => `Verified. Opening ${product}…`,
  or: "or",
  passkey: "Use a passkey instead",
  passkeyWaiting: "Confirm in the prompt from your browser.",
  noPasskey: (product) => `No passkey for ${product} in this browser. Use your code instead.`,
  lost: "Lost your phone and your recovery codes? Ask your site admin to reset your 2FA.",
  back: "Sign in as someone else",
  failed: "Could not check the code. Check the connection and try again.",
  errors: { RATE_LIMITED: "Too many tries in a short time. Wait a minute, then try again." },
}

// Read in event handlers only, never during render.
const clock = () => Date.now()
const clockOf = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
const timeOf = (v: string | Date | undefined) => {
  const t = v === undefined ? NaN : v instanceof Date ? v.getTime() : Date.parse(v)
  return Number.isFinite(t) ? t : undefined
}

function Problem({ id, children }: { id: string; children: React.ReactNode }) {
  // enter-only-ok: a swap in the status line, replaced in place by the next message.
  return (
    <p id={id} className="flex animate-appear items-start gap-2 text-sm text-danger">
      <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

export type AuthTwoFactorContentProps = {
  product?: string
  /** Who is signing in, so someone on a shared screen sees whose code is asked for. */
  email?: string
  defaultMethod?: TwoFactorMethod
  /** Check the code on your server: a result, nothing (signed in), or an error with a `code`. */
  onVerify: (input: TwoFactorInput) => Promise<TwoFactorResult | void>
  /** A pause your server already holds (ISO 8601 or a Date): the field and button wait, counting down. */
  lockedUntil?: string | Date
  /** The shape of a recovery code, checked before sending; uppercase. */
  recoveryPattern?: RegExp
  /** How long "Remember this browser" lasts, in days. */
  rememberDays?: number
  defaultRemember?: boolean
  /** Offers a passkey as the quicker way (navigator.credentials.get); false or a dismissed prompt is no passkey here. */
  onPasskey?: () => Promise<boolean | void>
  onSignedIn?: () => void
  /** Back to the first step, to sign in as someone else. */
  onBack?: () => void
  labels?: Partial<AuthTwoFactorLabels>
  className?: string
}

/**
 * The step after the password: a 6-digit code or a recovery code, remember this browser for 30 days, errors and a pause
 * in words, a passkey as the quicker way. Everything comes from your callbacks; refusals are worded by `code`.
 */
export function AuthTwoFactorContent({
  product = "Fleet console",
  email,
  defaultMethod = "app",
  onVerify,
  lockedUntil: pausedUntil,
  recoveryPattern = /^[A-Z0-9]{4}-?[A-Z0-9]{4}$/,
  rememberDays = 30,
  defaultRemember = false,
  onPasskey,
  onSignedIn,
  onBack,
  labels,
  className,
}: AuthTwoFactorContentProps) {
  const l = {
    ...defaultAuthTwoFactorLabels,
    ...labels,
    errors: { ...defaultAuthTwoFactorLabels.errors, ...labels?.errors },
  }
  const [method, setMethod] = React.useState<TwoFactorMethod>(defaultMethod)
  const [code, setCode] = React.useState("")
  const [recovery, setRecovery] = React.useState("")
  const [remember, setRemember] = React.useState(defaultRemember)
  const [error, setError] = React.useState<string>()
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState(false)
  const pauseAt = timeOf(pausedUntil)
  const [lockedUntil, setLockedUntil] = React.useState(pauseAt)
  const [now, setNow] = React.useState(() => Date.now())
  const [passkey, setPasskey] = React.useState<"idle" | "waiting" | "failed">("idle")
  const [passkeyProblem, setPasskeyProblem] = React.useState<string>()
  const field = React.useRef<HTMLInputElement>(null)
  // A new pause from the server replaces the one in hand.
  const [seenPause, setSeenPause] = React.useState(pauseAt)
  if (seenPause !== pauseAt) {
    setSeenPause(pauseAt)
    setLockedUntil(pauseAt)
  }
  // Focus follows the outcome: the code field once it shows its error, so both are read together; the status once the
  // code is accepted. Never left on the page body.
  const [attempt, setAttempt] = React.useState(0)
  const status = React.useRef<HTMLParagraphElement>(null)
  React.useEffect(() => {
    if (attempt) field.current?.focus()
  }, [attempt])
  React.useEffect(() => {
    if (done) status.current?.focus()
  }, [done])
  const invalid = (message: string) => {
    setError(message)
    setAttempt((n) => n + 1)
  }

  const left = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0
  const locked = left > 0

  React.useEffect(() => {
    if (!lockedUntil) return
    const t = window.setInterval(() => {
      const at = Date.now()
      setNow(at)
      if (at >= lockedUntil) {
        setLockedUntil(undefined)
        setError(undefined)
      }
    }, 1000)
    return () => window.clearInterval(t)
  }, [lockedUntil])

  const switchTo = (m: TwoFactorMethod) => {
    setMethod(m)
    setError(undefined)
  }

  const signedIn = () => {
    setDone(true)
    onSignedIn?.()
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (locked || busy) return
    const value = method === "app" ? code : recovery.trim().toUpperCase()
    if (method === "app" && value.length < 6) return invalid(l.codeShort)
    if (method === "recovery" && !recoveryPattern.test(value)) return invalid(l.recoveryInvalid)
    setBusy(true)
    setError(undefined)
    let result: TwoFactorResult | void
    try {
      result = await onVerify({ code: value, method, rememberBrowser: remember })
    } catch (err) {
      setBusy(false)
      // A request that fails (no network, a server error) is not a wrong code: it says so, and the code stays to send again.
      if (isStepUpCancelled(err)) return
      const word = l.errors[errorCodeOf(err) ?? ""]
      return word ? invalid(word) : setError(l.failed)
    }
    setBusy(false)
    if (!result || result.ok) return signedIn()
    if (result.reason === "locked") {
      const at = clock()
      setNow(at)
      setLockedUntil(at + result.retryAfter * 1000)
      return setError(l.locked(result.retryAfter))
    }
    invalid(
      result.attemptsLeft === undefined ? l.wrong[method] : `${l.wrong[method]} ${l.triesLeft(result.attemptsLeft)}`,
    )
  }

  const tryPasskey = async () => {
    if (!onPasskey) return
    setPasskey("waiting")
    setPasskeyProblem(undefined)
    // A prompt the person cancels rejects (NotAllowedError), as does one that times out: both are a failed try, with the
    // way back to the code, never a button left waiting. A refusal with a code says its words.
    try {
      if ((await onPasskey()) === false) return setPasskey("failed")
      setPasskey("idle")
      signedIn()
    } catch (err) {
      setPasskey("failed")
      setPasskeyProblem(l.errors[errorCodeOf(err) ?? ""])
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
        <PageHeader
          title={l.title[method]}
          description={
            <>
              {method === "app" ? l.description.app(product) : l.description.recovery}
              {email && (
                <> {l.signingInAs(<span className="font-medium wrap-anywhere text-foreground">{email}</span>)}</>
              )}
            </>
          }
          className="pb-0"
        />

        {/* Mounted from the start, empty and out of the flow until the code is accepted, so its message is announced. */}
        {/* enter-only-ok: shown once, when the code is accepted; the page moves on from there. */}
        <p ref={status} role="status" tabIndex={-1} className={done ? "animate-appear text-sm" : "sr-only"}>
          {done && l.verified(product)}
        </p>
        {!done && (
          <>
            <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
              {method === "app" ? (
                <Field label={l.code} error={error}>
                  <InputOTP
                    ref={field}
                    // eslint-disable-next-line jsx-a11y/no-autofocus -- the code is the only thing to do on this step
                    autoFocus
                    maxLength={6}
                    pattern={REGEXP_ONLY_DIGITS}
                    disabled={locked}
                    value={code}
                    onChange={(v) => {
                      setCode(v)
                      if (!locked) setError(undefined)
                    }}
                    // The six boxes share the column's width, so their edges line up with the button below.
                    containerClassName="w-full"
                  >
                    <InputOTPGroup className="w-full gap-2">
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <InputOTPSlot
                          key={i}
                          index={i}
                          aria-invalid={error ? true : undefined}
                          className="w-auto flex-1"
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </Field>
              ) : (
                <Field label={l.recovery} hint={l.recoveryHint} error={error}>
                  <Input
                    ref={field}
                    // eslint-disable-next-line jsx-a11y/no-autofocus -- the code is the only thing to do on this step
                    autoFocus
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    placeholder={l.recoveryPlaceholder}
                    className="font-mono uppercase"
                    disabled={locked}
                    value={recovery}
                    onChange={(e) => {
                      setRecovery(e.target.value)
                      if (!locked) setError(undefined)
                    }}
                  />
                </Field>
              )}
              <ChoiceField
                label={l.remember(rememberDays)}
                description={l.rememberHint}
                control={<Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} />}
              />
              <Button type="submit" size="lg" loading={busy} disabled={locked}>
                {/* The countdown is the button's own text and is not announced every second; the error above says it once. */}
                {locked ? <span className="tabular-nums">{l.tryAgainIn(clockOf(left))}</span> : l.verify}
              </Button>
              <Button type="button" variant="ghost" onClick={() => switchTo(method === "app" ? "recovery" : "app")}>
                {l.switchTo[method === "app" ? "recovery" : "app"]}
              </Button>
            </form>

            {onPasskey && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Separator className="flex-1" />
                  {l.or}
                  <Separator className="flex-1" />
                </div>
                <Button variant="secondary" size="lg" loading={passkey === "waiting"} onClick={() => void tryPasskey()}>
                  <Fingerprint aria-hidden="true" />
                  {l.passkey}
                </Button>
                <div role="status" className="min-h-5 text-sm">
                  {passkey === "waiting" && <span className="text-muted-foreground">{l.passkeyWaiting}</span>}
                  {passkey === "failed" && (
                    <Problem id="two-factor-passkey-error">{passkeyProblem ?? l.noPasskey(product)}</Problem>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex flex-col items-start gap-2">
          <p className="text-xs text-muted-foreground">{l.lost}</p>
          {onBack && (
            <Button variant="link" size="sm" className="px-0" onClick={onBack}>
              {l.back}
            </Button>
          )}
        </div>
      </div>
    </main>
  )
}

/** The sample's server: answers after `ms`, and never once the block has gone. */
function useSampleReply() {
  const timers = React.useRef(new Set<ReturnType<typeof setTimeout>>())
  React.useEffect(() => {
    const all = timers.current
    return () => all.forEach((t) => clearTimeout(t))
  }, [])
  return <T,>(ms: number, value: () => T) =>
    new Promise<T>((resolve) => {
      const t = setTimeout(() => {
        timers.current.delete(t)
        resolve(value())
      }, ms)
      timers.current.add(t)
    })
}

/**
 * The step after the password: a 6-digit code or a recovery code, remember this browser for 30 days, errors and a pause
 * in words, a passkey as the quicker way. This is AuthTwoFactorContent on a sample server: 123456 and 7KQ2-MV9T work,
 * five wrong codes pause sign-in for 5 minutes, and this browser has no passkey.
 */
export function AuthTwoFactor({
  product = "Fleet console",
  email = "mei.lin@example.com",
  defaultMethod = "app",
  onVerify,
  passkey = true,
  onPasskey,
  onSignedIn,
  onBack,
}: {
  product?: string
  email?: string
  defaultMethod?: TwoFactorMethod
  /** Check the code on your server. `remember` asks it to trust this browser for 30 days. */
  onVerify?: (code: string, method: TwoFactorMethod, remember: boolean) => Promise<TwoFactorResult>
  /** Offer a passkey as the quicker way; false when the account has none. */
  passkey?: boolean
  /** Start WebAuthn (navigator.credentials.get) and resolve true when it succeeds. */
  onPasskey?: () => Promise<boolean>
  onSignedIn?: () => void
  onBack?: () => void
}) {
  const reply = useSampleReply()
  const wrong = React.useRef(0)
  const sample = ({ code, method }: TwoFactorInput) =>
    reply<TwoFactorResult>(600, () => {
      if (method === "app" ? code === "123456" : code.replace("-", "") === "7KQ2MV9T") return { ok: true }
      wrong.current += 1
      return wrong.current >= 5
        ? { ok: false, reason: "locked", retryAfter: 300 }
        : { ok: false, reason: "wrong", attemptsLeft: 5 - wrong.current }
    })
  return (
    <AuthTwoFactorContent
      product={product}
      email={email}
      defaultMethod={defaultMethod}
      onVerify={onVerify ? ({ code, method, rememberBrowser }) => onVerify(code, method, rememberBrowser) : sample}
      onPasskey={passkey ? (onPasskey ?? (() => reply(900, () => false))) : undefined}
      onSignedIn={onSignedIn}
      onBack={onBack}
    />
  )
}
