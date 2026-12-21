"use client";

import * as React from "react";

import { ChoiceField, FieldSet } from "./choice-field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";
import { Switch } from "./switch";

// Quota Field — Figma 2894:769 (page 2894:584), drawn from this code: a Choice Field switch row over an Input Group.
//
// "Unlimited" and "0" are different answers and an empty box is neither, so
// unlimited is its own switch and `null`; the box only shows when it is off.
// An emptied box sends nothing and puts the last number back on blur. The last
// number is kept across the switch. Usage reads "8 of 10 in use", and turns
// into a warning when more is in use than the limit allows.
// shortcut: plain conditional rendering, not Reveal — swap in Reveal once #690 lands on syncai/dev.

/** A limit as words: `null` is Unlimited. */
export function formatQuota(value: number | null, locale?: string, unit?: string) {
  if (value === null) return "Unlimited";
  const n = new Intl.NumberFormat(locale).format(value);
  return unit ? `${n} ${unit}` : n;
}

export interface QuotaFieldProps {
  /** `null` is unlimited; 0 allows none. */
  value: number | null;
  onValueChange: (value: number | null) => void;
  legend: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  min?: number;
  max?: number;
  step?: number;
  /** After the number, as in "10 devices". */
  unit?: string;
  /** How many are in use now. */
  used?: number;
  /** The number the box starts at when a limit is first turned on. */
  initialLimit?: number;
  disabled?: boolean;
  locale?: string;
  labels?: {
    unlimited?: React.ReactNode;
    unlimitedDescription?: React.ReactNode;
    limit?: string;
    decrease?: string;
    increase?: string;
    usage?: (used: string, limit: string) => React.ReactNode;
    over?: (used: string, limit: string) => React.ReactNode;
  };
  className?: string;
}

function QuotaField({
  value,
  onValueChange,
  legend,
  hint,
  error,
  min = 0,
  max,
  step = 1,
  unit,
  used,
  initialLimit,
  disabled,
  locale,
  labels,
  className,
}: QuotaFieldProps) {
  const id = React.useId();
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min, n));
  const lastLimit = React.useRef(clamp(value ?? initialLimit ?? used ?? min));
  React.useEffect(() => {
    if (value !== null) lastLimit.current = value;
  }, [value]);
  // What the box shows while it is being typed in; null when it follows value.
  const [draft, setDraft] = React.useState<string | null>(null);

  const format = (n: number) => new Intl.NumberFormat(locale).format(n);
  const usage =
    used !== undefined && value !== null
      ? used > value
        ? (labels?.over ?? ((u, l) => `${u} in use, over the limit of ${l}. Nothing new can be added.`))(
            format(used),
            format(value),
          )
        : (labels?.usage ?? ((u, l) => `${u} of ${l} in use`))(format(used), format(value))
      : null;

  const commit = (n: number) => onValueChange(clamp(n));

  return (
    <FieldSet legend={legend} hint={hint} error={error} disabled={disabled} className={className}>
      <ChoiceField
        label={labels?.unlimited ?? "Unlimited"}
        description={labels?.unlimitedDescription ?? "No limit at all. Turn it off to set a number; 0 means none allowed."}
        control={
          <Switch checked={value === null} onCheckedChange={(on) => onValueChange(on ? null : lastLimit.current)} />
        }
      />
      {value !== null ? (
        <div className="flex flex-col gap-1 pt-1">
          <InputGroup className="w-48 pr-0.5 pl-0.5">
            <InputGroupButton
              aria-label={labels?.decrease ?? "Decrease"}
              disabled={disabled || value <= min}
              onClick={() => commit(value - step)}
            >
              <MinusIcon />
            </InputGroupButton>
            <InputGroupInput
              id={`${id}-limit`}
              aria-label={labels?.limit ?? "Limit"}
              aria-describedby={usage ? `${id}-usage` : undefined}
              aria-invalid={error ? true : undefined}
              inputMode="numeric"
              className="text-center tabular-nums"
              value={draft ?? String(value)}
              onChange={(e) => {
                const text = e.target.value.replace(/[^\d]/g, "");
                setDraft(text);
                if (text !== "") commit(Number(text));
              }}
              onBlur={() => setDraft(null)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  setDraft(null);
                  commit(value + (e.key === "ArrowUp" ? step : -step));
                }
              }}
            />
            {unit ? <InputGroupAddon className="text-[14px]">{unit}</InputGroupAddon> : null}
            <InputGroupButton
              aria-label={labels?.increase ?? "Increase"}
              disabled={disabled || (max !== undefined && value >= max)}
              onClick={() => commit(value + step)}
            >
              <PlusIcon />
            </InputGroupButton>
          </InputGroup>
          {usage ? (
            <p
              id={`${id}-usage`}
              className={
                used !== undefined && used > value
                  ? "font-sans text-[12px]/[18px] text-(--status-warning-on-tint)"
                  : "font-sans text-[12px]/[18px] text-(--text-secondary)"
              }
            >
              {usage}
            </p>
          ) : null}
        </div>
      ) : null}
    </FieldSet>
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M5 10h10" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M5 10h10M10 5v10" />
    </svg>
  );
}

export { QuotaField };
