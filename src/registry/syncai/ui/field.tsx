import * as React from "react";
import { Info } from "lucide-react";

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
 * Colours come from the Input page's own tokens (--in-label-fg, --in-hint-fg),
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
  /** Adds the required mark after the label. Shorthand for `marker="required"`. */
  required?: boolean;
  /**
   * The mark after the label. The library draws four (2681:123-2681:176) and
   * they say different things: `required` is a rule, `optional` is permission,
   * `info` says the hint underneath is worth reading. Only one at a time.
   */
  marker?: "required" | "optional" | "info";
  /**
   * The words the optional mark shows. The library writes "(optional)" because
   * its labels are English; this file's callers are not, so it is a prop rather
   * than a string baked into the component.
   */
  optionalLabel?: React.ReactNode;
  /**
   * Greys the label, its mark and the message with --text-disabled (2681:322).
   * The library dims with a lower-contrast colour, never opacity. It does not
   * disable the control: pass `disabled` to that as well.
   */
  disabled?: boolean;
}

function Field({
  id,
  label,
  hint,
  error,
  required,
  marker,
  optionalLabel = "(optional)",
  disabled,
  className,
  children,
  ...props
}: FieldProps) {
  const message = error ?? hint;
  const mark = marker ?? (required ? "required" : undefined);

  return (
    <div data-slot="field" data-invalid={error ? true : undefined} data-disabled={disabled || undefined} className={cn("flex flex-col gap-2", className)} {...props}>
      {label ? (
        <label
          // 標籤自己也帶 id：radiogroup、checkbox 群組這種不能被 <label for>
          // 指到的控制項，只能反過來用 aria-labelledby 指這裡。
          id={`${id}-label`}
          htmlFor={id}
          data-slot="field-label"
          // 14 Medium，不是 Bold —— 元件庫的 Label 說明就是這麼寫的（2681:179）。
          // 標籤是欄位的名字，不是標題；700 會讓每一個欄位都在搶同一份注意力。
          className={cn(
            "font-sans text-[14px]/[normal] font-medium",
            disabled ? "text-(--text-disabled)" : "text-[color:var(--in-label-fg)]",
          )}
        >
          {label}
          {/* The three marks sit 4px after the label. Optional and info take
              the muted grey; required is red, and red of its own — not
              --in-error. A field that must be filled and a field that was
              filled wrongly are different things, and the file gives them
              different reds (2681:133 against the error token) so the mark
              does not change meaning when the field fails. It therefore does
              not react to `error` either: the border and the message already
              carry that. */}
          {mark === "required" ? (
            <span
              data-slot="field-required"
              aria-hidden="true"
              // 停用時星號也灰掉（2681:139）：一個填不了的欄位，「必填」已經不是要求。
              className={cn("ml-1", !disabled && "text-[color:var(--in-required-fg)]")}
            >
              *
            </span>
          ) : null}
          {mark === "optional" ? (
            // 12px, and not bold: the label carries the weight, the mark does
            // not compete with it.
            <span
              data-slot="field-optional"
              className={cn("ml-1 text-[12px]/[16px] font-normal", !disabled && "text-[color:var(--in-label-muted-fg)]")}
            >
              {optionalLabel}
            </span>
          ) : null}
          {mark === "info" ? (
            // Decorative on purpose: what it promises is the hint underneath,
            // which `fieldControlProps` already hands to the control as its
            // description. An icon that announced itself would say it twice.
            <Info
              data-slot="field-info"
              aria-hidden="true"
              className={cn(
                "ml-1 inline-block size-4 shrink-0 align-text-bottom",
                !disabled && "text-[color:var(--in-label-muted-fg)]",
              )}
            />
          ) : null}
        </label>
      ) : null}

      {children}

      {message ? (
        <p
          id={`${id}-help`}
          data-slot={error ? "field-error" : "field-hint"}
          role={error ? "alert" : undefined}
          // The error text takes the required red, not --in-error: 2681:294 draws
          // the words in #a3261b and keeps #c0392b for the control's border.
          className={cn(
            "font-sans text-[12px]/[16px]",
            disabled
              ? "text-(--text-disabled)"
              : error
                ? "text-[color:var(--in-required-fg)]"
                : "text-[color:var(--in-hint-fg)]",
          )}
        >
          {/* Text only. 2681:246 drew a 16px glyph before it, but the Input page
              (14:101) never did, and the library was aligned to the Input page. */}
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
