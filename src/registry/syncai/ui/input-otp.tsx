"use client";

import * as React from "react";
import { OTPInput, OTPInputContext } from "input-otp";

import { cn } from "@/lib/utils";

// Input OTP — built in code first, then drawn into the Figma library
// (page "Input OTP", component set 2887:226).
//
// Built on input-otp. One real <input> sits under the boxes, so typing,
// Backspace, the arrow keys, paste and SMS autofill (autocomplete
// "one-time-code") all behave as they do in any field; the boxes only draw
// what that input holds. Each box is a 44 square in Input's own tokens, so a
// code reads as the same family as the fields around it, and the box the next
// character lands in takes Input's focus border and grey outline. Clicking a
// filled box selects its character, so typing replaces just that one.

const MaskContext = React.createContext(false);

function InputOTP({
  className,
  containerClassName,
  mask = false,
  onFocus,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  /** Draw a dot in each filled box instead of the character, for a PIN. */
  mask?: boolean;
}) {
  return (
    <MaskContext.Provider value={mask}>
      <OTPInput
        data-slot="input-otp"
        onFocus={(event) => {
          onFocus?.(event);
          // A full code marked wrong is selected whole on the way in, so the
          // first digit typed starts it over instead of fighting six Backspaces.
          // input-otp puts its own caret on focus; this lands after it.
          const input = event.currentTarget;
          if (input.getAttribute("aria-invalid") !== "true" || input.value.length < props.maxLength) return;
          setTimeout(() => input.setSelectionRange(0, input.value.length));
        }}
        autoComplete="one-time-code"
        containerClassName={cn("group/otp flex items-center gap-3 has-disabled:cursor-not-allowed", containerClassName)}
        className={cn("disabled:cursor-not-allowed", className)}
        {...props}
      />
    </MaskContext.Provider>
  );
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={cn("flex min-w-0 items-center gap-2", className)} {...props} />;
}

function InputOTPSlot({ index, className, ...props }: React.ComponentProps<"div"> & { index: number }) {
  const context = React.useContext(OTPInputContext);
  const mask = React.useContext(MaskContext);
  const slot = context.slots[index];
  const char = slot?.char ?? null;

  return (
    <div
      data-slot="input-otp-slot"
      data-active={slot?.isActive || undefined}
      className={cn(
        // shrink: on a narrow phone a long code gives up a few px a box rather
        // than running off the edge.
        "relative flex h-11 w-11 min-w-0 shrink items-center justify-center rounded-sm border font-sans text-[20px] font-medium",
        "border-(--in-border) bg-(--in-bg) bg-[image:var(--in-bg-image)] text-(--in-fg) shadow-[var(--in-shadow),var(--in-inset)]",
        "transition-[border-color,box-shadow] duration-200 ease-out",
        "data-active:z-10 data-active:border-(--in-focus-border) data-active:outline-2 data-active:outline-(--focus-outline) data-active:outline-solid",
        "group-has-[input[aria-invalid=true]]/otp:border-2 group-has-[input[aria-invalid=true]]/otp:border-(--in-error)",
        "group-has-[input[aria-invalid=true]]/otp:data-active:outline-(--in-error)/20",
        "group-has-disabled/otp:border-(--in-disabled-border) group-has-disabled/otp:bg-(--in-disabled-overlay) group-has-disabled/otp:bg-[image:none]",
        "group-has-disabled/otp:text-(--in-disabled-fg) group-has-disabled/otp:shadow-none",
        className,
      )}
      {...props}
    >
      {char ? (mask ? <span aria-hidden className="size-2.5 rounded-full bg-current" /> : char) : null}
      {slot?.hasFakeCaret ? (
        <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-5 w-px bg-(--in-fg) motion-safe:animate-pulse" />
        </span>
      ) : null}
    </div>
  );
}

function InputOTPSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" className={cn("flex items-center", className)} {...props}>
      <span className="h-0.5 w-3 rounded-full bg-(--text-tertiary)" />
    </div>
  );
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
