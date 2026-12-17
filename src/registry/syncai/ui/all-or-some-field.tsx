"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Checkbox } from "./checkbox";
import { ChoiceField, FieldSet } from "./choice-field";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Reveal } from "./reveal";

// All or Some Field — Figma 2894:583 (page 2894:316), drawn from this code with Choice Field's rows.
//
// "All" and "every one of today's" are different answers: all includes what is
// added later, a list stays fixed. So the choice is two radio cards, and the
// list only shows under "Only these". `null` means all; an array, even a full
// or an empty one, means exactly those. Ticking every box never turns into all,
// and the last list comes back after a trip to "All".
// The list folds open and shut under "Only these" with Reveal, so nothing below jumps.

export interface AllOrSomeOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  /** Why this one cannot be picked, shown under its label. */
  reason?: React.ReactNode;
}

export interface AllOrSomeFieldProps {
  /** The rows under "Only these". Leave out when `list` draws them instead. */
  options?: AllOrSomeOption[];
  /** Your own rows under "Only these", in place of `options`: Scope Picker's grouped scopes. */
  list?: React.ReactNode;
  /** `null` is all, including ones added later; an array is exactly those. */
  value: string[] | null;
  onValueChange: (value: string[] | null) => void;
  legend: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  /** When "All" cannot be picked: the reason under it, and the card is disabled. */
  allDisabledReason?: React.ReactNode;
  disabled?: boolean;
  labels?: {
    all?: React.ReactNode;
    allDescription?: React.ReactNode;
    some?: React.ReactNode;
    someDescription?: React.ReactNode;
    none?: React.ReactNode;
  };
  className?: string;
}

function AllOrSomeField({
  options = [],
  list,
  value,
  onValueChange,
  legend,
  hint,
  error,
  allDisabledReason,
  disabled,
  labels,
  className,
}: AllOrSomeFieldProps) {
  const listId = React.useId();
  // The list to bring back when "Only these" is picked again.
  const lastList = React.useRef<string[]>(value ?? []);
  React.useEffect(() => {
    if (value) lastList.current = value;
  }, [value]);

  const toggle = (option: string, on: boolean) => {
    const current = value ?? [];
    onValueChange(on ? [...current, option] : current.filter((v) => v !== option));
  };

  return (
    <FieldSet legend={legend} hint={hint} error={error} disabled={disabled} className={className}>
      <RadioGroup
        value={value === null ? "all" : "some"}
        onValueChange={(mode) => onValueChange(mode === "all" ? null : lastList.current)}
        aria-invalid={error ? true : undefined}
        className="gap-2"
      >
        <ChoiceField
          label={labels?.all ?? "All, including future ones"}
          description={allDisabledReason ?? labels?.allDescription ?? "Anything added later is included too."}
          control={<RadioGroupItem value="all" disabled={allDisabledReason != null} />}
        />
        <ChoiceField
          label={labels?.some ?? "Only these"}
          description={labels?.someDescription ?? "Fixed: anything added later is not included."}
          control={<RadioGroupItem value="some" aria-controls={listId} />}
        />
      </RadioGroup>
      {/* 27 = card edge 1 + padding 12 + radio 18 + gap 8, less the row's own 12: the boxes line up under "Only these". */}
      {/* -mt-2 cancels the FieldSet's gap, so a shut list takes no space; pt-2 puts it back inside. */}
      <Reveal open={value !== null} className="-mt-2">
        <div id={listId} role="group" aria-label="Included" className="flex flex-col gap-1 pt-2 pl-[27px]">
          {list ??
            options.map((option) => (
              <ChoiceField
                key={option.value}
                label={option.label}
                description={option.reason ?? option.description}
                control={
                  <Checkbox
                    checked={value?.includes(option.value) ?? false}
                    onCheckedChange={(on) => toggle(option.value, on === true)}
                    disabled={option.disabled}
                  />
                }
              />
            ))}
          {list == null && value?.length === 0 ? (
            <p className={cn("px-3 font-sans text-[12px]/[18px] text-(--status-warning-on-tint)")}>
              {labels?.none ?? "None picked: nothing is included."}
            </p>
          ) : null}
        </div>
      </Reveal>
    </FieldSet>
  );
}

export { AllOrSomeField };
