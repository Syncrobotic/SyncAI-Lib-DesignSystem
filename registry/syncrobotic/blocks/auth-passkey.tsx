// @syncrobotic/auth-passkey v0.73.0 · update: npx shadcn add @syncrobotic/auth-passkey --overwrite
"use client"

import * as React from "react"
import { Fingerprint } from "lucide-react"
import { cn } from "@/lib/utils"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Field } from "@/registry/syncrobotic/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot, REGEXP_ONLY_DIGITS } from "@/registry/syncrobotic/ui/input-otp"
import { PageHeader } from "@/registry/syncrobotic/ui/page-header"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { Separator } from "@/registry/syncrobotic/ui/separator"

export type AuthPasskeyLabels = {
  title: (product: string) => string
  description: string
  passkey: string
  waiting: string
  /** No passkey for this product on this device, or the prompt was cancelled. */
  noPasskey: (product: string) => string
  or: string
  useCode: string
  code: string
  codeShort: string
  codeWrong: string
  /** A code check that failed without an answer: not a wrong code. */
  codeFailed: string
  signInWithCode: string
  usePasskey: string
  signedIn: (product: string) => string
  /** After a code sign-in, when `onRegister` is given. */
  registerTitle: string
  registerBody: string
  register: string
  notNow: string
  registered: string
  footer: string
  /** When a code has no line in `errors`. */
  failed: string
  /** Copy per error `code`; the message is never shown. */
  errors: Record<string, string>
}

export const defaultAuthPasskeyLabels: AuthPasskeyLabels = {
  title: (product) => `Sign in to ${product}`,
  description: "No password: use the passkey on this device.",
  passkey: "Sign in with a passkey",
  waiting: "Confirm in the prompt from your browser.",
  noPasskey: (product) => `No passkey for ${product} on this device. Use a code, or try another device.`,
  or: "or",
  useCode: "Use a code from an authenticator app",
  code: "Code from your authenticator app",
  codeShort: "Enter all 6 digits.",
  codeWrong: "That code did not work. Codes change every 30 seconds; try the current one.",
  codeFailed: "Could not check the code. Check the connection and try again.",
  signInWithCode: "Sign in with code",
  usePasskey: "Use a passkey instead",
  signedIn: (product) => `Signed in. Opening ${product}…`,
  registerTitle: "Add a passkey to this device?",
  registerBody: "Next time, sign in with your fingerprint, face or device PIN instead of a code.",
  register: "Add a passkey",
  notNow: "Not now",
  registered: "Passkey added. Use it next time you sign in on this device.",
  footer: "Lost your device? Ask your site admin to reset your sign-in.",
  failed: "That did not work. Try again.",
  errors: {
    PASSKEY_ALREADY_REGISTERED: "This device already has a passkey for your account.",
    RATE_LIMITED: "Too many tries in a short time. Wait a minute, then try again.",
  },
}

/** A WebAuthn prompt the person dismissed or that timed out: no passkey used, never an error to word. */
const promptDismissed = (e: unknown) => e instanceof Error && (e.name === "NotAllowedError" || e.name === "AbortError")

export type AuthPasskeyContentProps = {
  product?: string
  /** Run WebAuthn (navigator.credentials.get). Resolve when signed in; false or a dismissed prompt means no passkey here. */
  onPasskey: () => Promise<boolean | void>
  /** Shows the code way in. Resolve false for a wrong code; throw with a `code` to refuse. */
  onCode?: (code: string) => Promise<boolean | void>
  /** After a code sign-in, offers a passkey for next time (navigator.credentials.create). */
  onRegister?: () => Promise<void>
  /** Signed in, and any passkey offer answered: go on to the product. */
  onSignedIn?: () => void
  labels?: Partial<AuthPasskeyLabels>
  className?: string
}

type Step = "passkey" | "waiting" | "failed" | "code" | "register" | "done"

/** Passkey sign-in with a code as the way back in, from your callbacks; errors by `code`, focus on the field in error. */
export function AuthPasskeyContent({
  product = "Fleet console",
  onPasskey,
  onCode,
  onRegister,
  onSignedIn,
  labels,
  className,
}: AuthPasskeyContentProps) {
  const l = {
    ...defaultAuthPasskeyLabels,
    ...labels,
    errors: { ...defaultAuthPasskeyLabels.errors, ...labels?.errors },
  }
  const [step, setStep] = React.useState<Step>("passkey")
  const [problem, setProblem] = React.useState<string>()
  const [code, setCode] = React.useState("")
  const [codeError, setCodeError] = React.useState<string>()
  const [busy, setBusy] = React.useState(false)
  const [said, setSaid] = React.useState("")
  // After a code is refused, focus goes to the code field once it shows the error, so both are read together; the
  // status takes focus once signed in.
  const [attempt, setAttempt] = React.useState(0)
  const form = React.useRef<HTMLFormElement>(null)
  const status = React.useRef<HTMLParagraphElement>(null)
  React.useEffect(() => {
    if (attempt)
      form.current?.querySelector<HTMLElement>(":is(input, textarea, select, button)[aria-invalid=true]")?.focus()
  }, [attempt])
  React.useEffect(() => {
    if (step === "done" || step === "register") status.current?.focus()
  }, [step])
  const wordOf = (e: unknown, fallback: string) => l.errors[errorCodeOf(e) ?? ""] ?? fallback

  const done = () => {
    setStep("done")
    onSignedIn?.()
  }

  const passkey = async () => {
    setStep("waiting")
    setProblem(undefined)
    try {
      if ((await onPasskey()) === false) return setStep("failed")
      setSaid(l.signedIn(product))
      done()
    } catch (e) {
      setStep("failed")
      if (!promptDismissed(e) && !isStepUpCancelled(e)) setProblem(wordOf(e, l.failed))
    }
  }

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!onCode || busy) return
    if (code.length < 6) {
      setCodeError(l.codeShort)
      return setAttempt((n) => n + 1)
    }
    setBusy(true)
    let message: string | undefined
    try {
      message = (await onCode(code)) === false ? l.codeWrong : undefined
    } catch (err) {
      message = isStepUpCancelled(err) ? undefined : wordOf(err, l.codeFailed)
      if (!message) return setBusy(false)
    }
    setBusy(false)
    setCodeError(message)
    if (message) return setAttempt((n) => n + 1)
    setSaid(l.signedIn(product))
    if (onRegister) setStep("register")
    else done()
  }

  const register = async () => {
    if (!onRegister) return
    setBusy(true)
    setProblem(undefined)
    try {
      await onRegister()
      setSaid(l.registered)
      done()
    } catch (e) {
      if (!promptDismissed(e) && !isStepUpCancelled(e)) setProblem(wordOf(e, l.failed))
    } finally {
      setBusy(false)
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

        {/* Mounted from the start, empty and out of the flow until signed in, so its message is announced. */}
        <p
          ref={status}
          role="status"
          tabIndex={-1}
          className={step === "done" || step === "register" ? "animate-appear text-sm" : "sr-only"}
        >
          {step === "done" || step === "register" ? said : ""}
        </p>

        {step === "register" ? (
          <div className="flex animate-appear flex-col gap-4 rounded-md bg-card p-4 ring-1 ring-border">
            <span className="flex flex-col gap-1">
              <span className="font-medium">{l.registerTitle}</span>
              <span className="text-sm text-muted-foreground">{l.registerBody}</span>
            </span>
            <Reveal open={!!problem} className="-mt-4">
              {problem && (
                <p role="alert" className="pt-4 text-sm text-danger">
                  {problem}
                </p>
              )}
            </Reveal>
            <Button onClick={() => void register()} loading={busy}>
              <Fingerprint aria-hidden="true" />
              {l.register}
            </Button>
            <Button variant="ghost" onClick={done}>
              {l.notNow}
            </Button>
          </div>
        ) : step === "done" ? null : step === "code" ? (
          <form
            ref={form}
            noValidate
            onSubmit={(e) => void submitCode(e)}
            className="flex animate-appear flex-col gap-4"
          >
            <Field label={l.code} error={codeError}>
              <InputOTP
                maxLength={6}
                pattern={REGEXP_ONLY_DIGITS}
                value={code}
                onChange={(v) => {
                  setCode(v)
                  setCodeError(undefined)
                }}
              >
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </Field>
            <Button type="submit" size="lg" loading={busy}>
              {l.signInWithCode}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setStep("passkey")}>
              {l.usePasskey}
            </Button>
          </form>
        ) : (
          <div className="flex flex-col gap-4">
            <Button size="lg" onClick={() => void passkey()} loading={step === "waiting"}>
              <Fingerprint aria-hidden="true" />
              {l.passkey}
            </Button>
            <div role="status" className="min-h-5 text-sm">
              {step === "waiting" && <span className="text-muted-foreground">{l.waiting}</span>}
              {step === "failed" && <span className="text-danger">{problem ?? l.noPasskey(product)}</span>}
            </div>
            {onCode && (
              <>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Separator className="flex-1" />
                  {l.or}
                  <Separator className="flex-1" />
                </div>
                <Button variant="secondary" size="lg" onClick={() => setStep("code")}>
                  {l.useCode}
                </Button>
              </>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground">{l.footer}</p>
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
  return <T,>(ms: number, value: T) =>
    new Promise<T>((resolve) => {
      const t = setTimeout(() => {
        timers.current.delete(t)
        resolve(value)
      }, ms)
      timers.current.add(t)
    })
}

/**
 * Sign in with a passkey, with a code from an authenticator app as the way back in on the same page. One button, then
 * the browser's own prompt (fingerprint, face or device PIN). This is AuthPasskeyContent on a sample server, where
 * 123456 is the code and this device has no passkey.
 */
export function AuthPasskey({
  product = "Fleet console",
  onPasskey,
  onCode,
}: {
  product?: string
  /** Start WebAuthn here (navigator.credentials.get) and resolve true when it succeeds. */
  onPasskey?: () => Promise<boolean>
  onCode?: (code: string) => Promise<boolean>
}) {
  const reply = useSampleReply()
  return (
    <AuthPasskeyContent
      product={product}
      onPasskey={onPasskey ?? (() => reply(900, false))}
      onCode={onCode ?? ((code) => reply(600, code === "123456"))}
    />
  )
}
