"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Checkbox } from "./checkbox";
import { Switch } from "./switch";

// Choice Field — Figma 2721:295 (rows) and 2721:610 (FieldSet), page "Choice Field".
//
// A Checkbox, RadioGroupItem or Switch as a whole row: the row is a <label>
// for the control, so a press anywhere on it toggles it, and it is at least
// 44 tall. The file draws the three differently and so does this:
//   - Checkbox: a bare row, the control first; a fill on hover.
//   - Radio: a card, the control first; the picked one takes the radio's
//     brand edge and a bold label. The file sets unpicked cards on bg/inset,
//     which reads as disabled, so every card is bg/elevated here.
//   - Switch: a card with the control last, because a switch acts at once.
// Focus draws the grey ring round the whole row instead of round the control.
// Control to text is 8, as the file's spec text says (its drawing has 16).
// The file's colours, matched to the nearest token by role: label
// text/primary, description and count text/secondary, disabled text/disabled,
// hover bg/inset, cards bg/elevated, their edges border and card/hairline.

export interface ChoiceFieldProps extends Omit<React.ComponentProps<"label">, "children"> {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** A Checkbox, RadioGroupItem or Switch. */
  control: React.ReactElement<Record<string, unknown>>;
  /** A count or a value at the end of the row. */
  trailing?: React.ReactNode;
  /** Where the control sits. Defaults to the end for a Switch, the start otherwise. */
  controlAt?: "start" | "end";
}

function ChoiceField({ label, description, control, trailing, controlAt, className, ...props }: ChoiceFieldProps) {
  const id = React.useId();
  const kind = control.type === Checkbox ? "checkbox" : control.type === Switch ? "switch" : "radio";
  const at = controlAt ?? (kind === "switch" ? "end" : "start");
  const controlId = (control.props.id as string | undefined) ?? `${id}-control`;
  const field = React.cloneElement(control, {
    id: controlId,
    // Named by the label alone; the description is read after it.
    "aria-labelledby": `${id}-label`,
    "aria-describedby": description ? `${id}-description` : undefined,
  });

  return (
    <label
      htmlFor={controlId}
      data-slot="choice-field"
      data-kind={kind}
      className={cn(
        "group/choice flex min-h-11 cursor-pointer gap-2 rounded-sm font-sans transition-colors",
        // The control's own ring gives way to the row's.
        "[&_:focus-visible]:outline-none! has-focus-visible:outline-2 has-focus-visible:outline-(--focus-outline) has-focus-visible:outline-solid",
        kind === "checkbox" && "items-center px-3 py-2 not-has-disabled:hover:bg-(--bg-inset)",
        kind === "radio" &&
          "items-start border border-(--border) bg-(--bg-elevated) p-3 not-has-disabled:hover:border-(--in-hover-border)",
        // The picked card takes the radio's own brand edge, 2px drawn inset so nothing moves.
        kind === "radio" &&
          "has-data-[state=checked]:border-(--rd-checked-border) has-data-[state=checked]:shadow-[inset_0_0_0_1px_var(--rd-checked-border)]",
        kind === "switch" && "items-center border border-(--card-hairline) bg-(--bg-elevated) px-4 py-3",
        "has-disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    >
      {at === "start" ? <span className={cn("flex shrink-0", kind === "radio" && "pt-px")}>{field}</span> : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          id={`${id}-label`}
          className={cn(
            "text-[14px]/[22px] text-(--text-primary) group-has-disabled/choice:text-(--text-disabled)",
            kind === "radio" && "leading-5 group-has-data-[state=checked]/choice:font-bold",
          )}
        >
          {label}
        </span>
        {description ? (
          <span
            id={`${id}-description`}
            className="text-[12px]/[18px] text-(--text-secondary) group-has-disabled/choice:text-(--text-disabled)"
          >
            {description}
          </span>
        ) : null}
      </span>
      {trailing != null ? (
        <span className="shrink-0 text-[12px]/[18px] font-bold text-(--text-secondary) tabular-nums group-has-disabled/choice:text-(--text-disabled)">
          {trailing}
        </span>
      ) : null}
      {at === "end" ? <span className="flex shrink-0">{field}</span> : null}
    </label>
  );
}

export interface FieldSetProps extends Omit<React.ComponentProps<"fieldset">, "children"> {
  legend: React.ReactNode;
  /** One line under the group, replaced by `error` when there is one. */
  hint?: React.ReactNode;
  error?: React.ReactNode;
  children: React.ReactNode;
}

/** Choices that answer one question, under a legend, with a hint or error under the group. */
function FieldSet({ legend, hint, error, className, children, disabled, ...props }: FieldSetProps) {
  const id = React.useId();
  const message = error ?? hint;
  return (
    <fieldset
      data-slot="fieldset"
      data-invalid={error ? true : undefined}
      disabled={disabled}
      aria-describedby={message ? `${id}-help` : undefined}
      className={cn(
        // 4 between bare rows, 8 between cards, as the file spaces them.
        "flex min-w-0 flex-col gap-1 has-[[data-kind=radio],[data-kind=switch]]:gap-2",
        className,
      )}
      {...props}
    >
      <legend className="float-left mb-1 w-full px-3 pb-1 font-sans text-[12px]/[18px] font-bold tracking-[1.1px] text-(--text-secondary) uppercase">
        {legend}
      </legend>
      {children}
      {message ? (
        <p
          id={`${id}-help`}
          role={error ? "alert" : undefined}
          className={cn(
            "px-3 pt-1 font-sans text-[12px]/[18px]",
            error ? "text-(--in-required-fg)" : "text-(--text-secondary)",
          )}
        >
          {message}
        </p>
      ) : null}
    </fieldset>
  );
}

export { ChoiceField, FieldSet };
