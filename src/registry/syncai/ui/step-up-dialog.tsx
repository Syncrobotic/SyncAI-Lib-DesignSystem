"use client";

import * as React from "react";

import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";
import { Field } from "./field";
import { Input } from "./input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./input-otp";
import { Reveal } from "./reveal";

// Step-up Dialog — Figma 2926:1628 (page "Step-up Dialog" 2926:893), drawn back from this code.
//
// A fresh check before a sensitive action: an authenticator code or the
// password, through your `verify`. Open it from the server's answer, not
// before every action, because only the server knows whether the session is
// fresh; `useStepUp` does that and runs the action again once the check
// passes, so nobody presses it twice. A code sends itself on its sixth digit,
// once. A failure says why from its `code`, clears the field and puts the
// focus back in it. With `setup` there is nothing to check yet: it offers the
// setup page instead and the action is cancelled.

export type StepUpMethod = "totp" | "password";
export type StepUpProof = { method: "totp"; code: string } | { method: "password"; password: string };

export interface StepUpDialogLabels {
  title: React.ReactNode;
  description: Record<StepUpMethod, React.ReactNode>;
  field: Record<StepUpMethod, React.ReactNode>;
  /** The link to the other method. */
  switchTo: Record<StepUpMethod, React.ReactNode>;
  verify: React.ReactNode;
  cancel: React.ReactNode;
  setupTitle: React.ReactNode;
  setupDescription: React.ReactNode;
  setup: React.ReactNode;
  /** A failure's message by its `code`; `default` for any other. */
  errors: Record<string, React.ReactNode> & { default: React.ReactNode };
}

export const defaultStepUpDialogLabels: StepUpDialogLabels = {
  title: "Confirm it's you",
  description: {
    totp: "Enter the 6-digit code from your authenticator app to continue.",
    password: "Enter your password to continue.",
  },
  field: { totp: "Authentication code", password: "Password" },
  switchTo: { totp: "Use a code instead", password: "Use your password instead" },
  verify: "Verify",
  cancel: "Cancel",
  setupTitle: "Set up two-step verification",
  setupDescription: "This action needs a second check, and your account has none yet. Set one up, then try again.",
  setup: "Set up",
  errors: {
    INVALID_CODE: "That code didn't work. Check your app and try again.",
    INVALID_PASSWORD: "That password is not right.",
    TOO_MANY_ATTEMPTS: "Too many tries. Wait a minute, then try again.",
    default: "We couldn't check that. Try again.",
  },
};

export interface StepUpDialogProps {
  open: boolean;
  /** No second factor yet: offers `onSetup` instead of a field. */
  setup?: boolean;
  /** Checks the proof with your auth server; reject with an error whose `code` picks the message. */
  verify: (proof: StepUpProof) => Promise<void>;
  onVerified: () => void;
  /** Cancel, Esc, the close button or a click outside. */
  onCancel: () => void;
  /** Goes to second-factor setup; the pending action is cancelled. */
  onSetup?: () => void;
  /** Which proofs to offer, the first shown first. */
  methods?: readonly StepUpMethod[];
  labels?: Partial<Omit<StepUpDialogLabels, "errors">> & { errors?: Record<string, React.ReactNode> };
  /** Portal mount node. */
  container?: HTMLElement | null;
}

function StepUpForm({
  verify,
  onVerified,
  onCancel,
  methods,
  labels,
}: Pick<StepUpDialogProps, "verify" | "onVerified" | "onCancel"> & {
  methods: readonly StepUpMethod[];
  labels: StepUpDialogLabels;
}) {
  const id = React.useId();
  const [method, setMethod] = React.useState<StepUpMethod>(methods[0] ?? "totp");
  const [value, setValue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<React.ReactNode>(null);
  const field = React.useRef<HTMLInputElement>(null);
  const other = methods.find((m) => m !== method);

  const submit = async (entered = value) => {
    if (busy || !entered) return;
    setBusy(true);
    try {
      await verify(method === "totp" ? { method, code: entered } : { method, password: entered });
      onVerified();
    } catch (err) {
      const code = (err as { code?: string } | null)?.code;
      setError((code && labels.errors[code]) ?? labels.errors.default);
      setValue("");
      setBusy(false);
      field.current?.focus();
    }
  };

  const fieldId = `${id}-${method}`;
  const control = {
    id: fieldId,
    ref: field,
    // Read-only, not disabled, while checking: a disabled field drops the focus and the dialog takes it.
    readOnly: busy,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": error ? `${fieldId}-help` : undefined,
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="flex flex-col gap-6"
    >
      <DialogHeader>
        <DialogTitle>{labels.title}</DialogTitle>
        <DialogDescription>{labels.description[method]}</DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Field id={fieldId} label={labels.field[method]}>
          {method === "totp" ? (
            <InputOTP
              {...control}
              maxLength={6}
              inputMode="numeric"
              pattern="^[0-9]*$"
              value={value}
              onChange={(next) => {
                setValue(next);
                if (next) setError(null);
              }}
              // Sends itself on the sixth digit, once: the field is busy until the answer comes.
              onComplete={(code: string) => void submit(code)}
            >
              <InputOTPGroup>
                {Array.from({ length: 6 }, (_, i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          ) : (
            <Input
              {...control}
              type="password"
              autoComplete="current-password"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError(null);
              }}
            />
          )}
        </Field>
        <Reveal open={error != null}>
          <p
            id={`${fieldId}-help`}
            role="alert"
            className="font-sans text-[12px]/[16px] text-[color:var(--in-required-fg)]"
          >
            {error}
          </p>
        </Reveal>
        {other ? (
          <Button
            type="button"
            variant="link"
            className="self-start px-0"
            onClick={() => {
              setMethod(other);
              setValue("");
              setError(null);
            }}
          >
            {labels.switchTo[other]}
          </Button>
        ) : null}
      </div>

      <DialogFooter>
        <Button type="button" variant="secondary" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit" loading={busy} disabled={!value}>
          {labels.verify}
        </Button>
      </DialogFooter>
    </form>
  );
}

function StepUpDialog({
  open,
  setup = false,
  verify,
  onVerified,
  onCancel,
  onSetup,
  methods = ["totp"],
  labels: labelsProp,
  container,
}: StepUpDialogProps) {
  const labels: StepUpDialogLabels = {
    ...defaultStepUpDialogLabels,
    ...labelsProp,
    errors: { ...defaultStepUpDialogLabels.errors, ...labelsProp?.errors },
  };

  // Opened from code, there is no trigger for Radix to hand the focus back to: keep
  // whatever started the action, and return to it on close. The field takes no
  // autoFocus of its own, so Radix still sees that element when it focuses the field.
  const returnTo = React.useRef<HTMLElement | null>(null);

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onCancel())}>
      <DialogContent
        container={container}
        size="sm"
        onOpenAutoFocus={() => {
          returnTo.current = document.activeElement as HTMLElement | null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnTo.current?.focus();
        }}
      >
        {setup ? (
          <div className="flex flex-col gap-6">
            <DialogHeader>
              <DialogTitle>{labels.setupTitle}</DialogTitle>
              <DialogDescription>{labels.setupDescription}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={onCancel}>
                {labels.cancel}
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onSetup?.();
                  onCancel();
                }}
              >
                {labels.setup}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          // Mounted afresh on each open, so no code or error from last time is left in it.
          <StepUpForm
            verify={verify}
            onVerified={onVerified}
            onCancel={onCancel}
            methods={methods}
            labels={labels}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

const needsStepUp = (err: unknown) => {
  const code = (err as { code?: string } | null)?.code;
  return code === "STEP_UP_REQUIRED" || code === "TWO_FACTOR_SETUP_REQUIRED";
};

/**
 * Runs an action; when the server answers that it needs a fresh check, opens
 * the dialog and runs the action again once the check passes. The promise
 * resolves with the action's result, or with `undefined` when the person
 * cancels, and nothing has changed.
 */
export function useStepUp(isStepUp: (err: unknown) => boolean = needsStepUp) {
  const [pending, setPending] = React.useState<{
    setup: boolean;
    retry: () => void;
    cancel: () => void;
  } | null>(null);

  const run = React.useCallback(
    <T,>(action: () => Promise<T>): Promise<T | undefined> =>
      action().catch((err: unknown) => {
        if (!isStepUp(err)) throw err;
        return new Promise<T | undefined>((resolve, reject) =>
          setPending({
            setup: (err as { code?: string }).code === "TWO_FACTOR_SETUP_REQUIRED",
            retry: () => action().then(resolve, reject),
            cancel: () => resolve(undefined),
          }),
        );
      }),
    [isStepUp],
  );

  const dialog = {
    open: pending !== null,
    setup: pending?.setup ?? false,
    onVerified: () => {
      pending?.retry();
      setPending(null);
    },
    onCancel: () => {
      pending?.cancel();
      setPending(null);
    },
  };

  return { run, dialog };
}

export { StepUpDialog };
