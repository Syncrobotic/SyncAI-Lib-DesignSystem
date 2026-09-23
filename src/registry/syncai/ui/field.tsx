import * as React from "react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Field — the shell every form control sits in: a label above, the control,
 * and one line underneath that is either a hint or the reason the control was
 * refused.
 *
 * The system had the controls (Input, Select, Switch, Checkbox, …) and the
 * label styling repeated by hand on every page that used them; this is that
 * repetition made into one thing. Two decisions are worth naming:
 *
 *  - The error replaces the hint rather than being added under it, so a field
 *    that fails does not push the rest of the form down.
 *  - The message keeps the field's own id + "-help", which `fieldControlProps`
 *    hands to the control as aria-describedby along with aria-invalid, so the
 *    two agree with a screen reader without the caller wiring it twice.
 *
 * Colours come from the Input page's own tokens (--in-label-fg, --in-error),
 * so a field follows the docs' forced light/dark panels with no dark: variants.
 * ------------------------------------------------------------------------- */

export interface FieldProps extends Omit<React.ComponentProps<"div">, "id"> {
  /** The control's id; the message underneath takes `${id}-help`. */
  id: string;
  /** Rendered above the control. Pass an empty string for a field whose label
   *  lives somewhere else (a settings row, say) and keep the aria wiring. */
  label?: React.ReactNode;
  /** One line under the control, replaced by `error` when there is one. */
  hint?: React.ReactNode;
  /** Marks the control invalid and replaces the hint. */
  error?: React.ReactNode;
  /** Adds the required mark after the label. */
  required?: boolean;
}

function Field({ id, label, hint, error, required, className, children, ...props }: FieldProps) {
  const message = error ?? hint;

  return (
    <div data-slot="field" data-invalid={error ? true : undefined} className={cn("flex flex-col gap-2", className)} {...props}>
      {label ? (
        <label
          // 標籤自己也帶 id：radiogroup、checkbox 群組這種不能被 <label for>
          // 指到的控制項，只能反過來用 aria-labelledby 指這裡。
          id={`${id}-label`}
          htmlFor={id}
          data-slot="field-label"
          className="font-sans text-[14px]/[normal] font-bold text-[color:var(--in-label-fg)]"
        >
          {label}
          {/* The required mark is not an error. It stays the muted label grey
              until the field actually is one, and then joins it. */}
          {required ? (
            <span
              data-slot="field-required"
              aria-hidden="true"
              className={cn("ml-1", error ? "text-[color:var(--in-error)]" : "text-[color:var(--in-label-muted-fg)]")}
            >
              *
            </span>
          ) : null}
        </label>
      ) : null}

      {children}

      {message ? (
        <p
          id={`${id}-help`}
          data-slot={error ? "field-error" : "field-hint"}
          role={error ? "alert" : undefined}
          className={cn("font-sans text-[12px]/[1.5]", error ? "text-[color:var(--in-error)]" : "text-(--fc-body)")}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}

/**
 * What the control needs so it agrees with its Field: the id, the invalid
 * state that the controls' own `aria-invalid:` styling keys off, and the
 * message as its description.
 */
function fieldControlProps(id: string, options?: { error?: React.ReactNode; hint?: React.ReactNode }) {
  const described = Boolean(options?.error || options?.hint);
  return {
    id,
    "aria-invalid": options?.error ? (true as const) : undefined,
    "aria-describedby": described ? `${id}-help` : undefined,
  };
}

export { Field, fieldControlProps };
