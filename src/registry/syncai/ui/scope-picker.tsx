"use client";

import * as React from "react";

import { AllOrSomeField } from "./all-or-some-field";
import { Checkbox } from "./checkbox";
import { ChoiceField, FieldSet } from "./choice-field";
import { Code } from "./code";

// Scope Picker — Figma 2916:483 (page "Scope Picker" 2916:2), drawn back from this code.
//
// Permission strings to grant, grouped by resource, never more than the viewer
// holds: a scope outside `allowedScopes` stays listed, disabled, with the reason,
// so people see what exists. Each group's box picks or drops every scope in it
// that may be granted, and shows the mixed state between. With `allowAll` the
// list sits under All or Some Field's "Only these", where `null` means every
// scope, including ones added later.

// 36-tall rows with no gap between them, as Facets' dense column: a long list of scopes reads as one block.
const dense = "min-h-9 py-1.5";

export interface ScopeOption {
  /** The permission string, e.g. "devices:read". */
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  /** The group it goes in. Defaults to the part of `value` before ":". */
  resource?: string;
}

export interface ScopeGroup {
  resource: string;
  scopes: ScopeOption[];
}

/** Scopes grouped by resource, groups in the order they first appear. */
export function groupScopes(scopes: readonly ScopeOption[]): ScopeGroup[] {
  const groups = new Map<string, ScopeOption[]>();
  for (const scope of scopes) {
    const resource = scope.resource ?? scope.value.split(":")[0];
    groups.set(resource, [...(groups.get(resource) ?? []), scope]);
  }
  return [...groups].map(([resource, list]) => ({ resource, scopes: list }));
}

/** Drops scopes the viewer does not hold, before a value that arrived from elsewhere is sent. `null` stays all. */
export function boundScopes(value: readonly string[] | null, allowedScopes?: readonly string[]): string[] | null {
  if (value === null) return null;
  return allowedScopes ? value.filter((v) => allowedScopes.includes(v)) : [...value];
}

export interface ScopePickerLabels {
  all: React.ReactNode;
  allDescription: React.ReactNode;
  some: React.ReactNode;
  someDescription: React.ReactNode;
  /** Under a scope the viewer does not hold. */
  notAllowed: React.ReactNode;
  /** The live line under the list. */
  selected: (count: number, formatted: string) => string;
}

export const defaultScopePickerLabels: ScopePickerLabels = {
  all: "All, including future ones",
  allDescription: "Scopes added later are granted too.",
  some: "Only these",
  someDescription: "Fixed: scopes added later are not granted.",
  notAllowed: "Not in your own permissions, so you cannot grant it.",
  selected: (count, formatted) => `${formatted} ${count === 1 ? "scope" : "scopes"} selected`,
};

export interface ScopePickerProps {
  /** Every scope a grant can hold, in the order to list them. */
  scopes: readonly ScopeOption[];
  /** The picked scopes. `null` means all, including ones added later, and only with `allowAll`. */
  value: readonly string[] | null;
  onValueChange: (value: string[] | null) => void;
  /** The scopes the viewer holds and so may grant. The rest show disabled with the reason. Defaults to all of `scopes`. */
  allowedScopes?: readonly string[];
  /** Offers "All, including future ones" beside "Only these". */
  allowAll?: boolean;
  legend: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  /** Words for a resource's heading, e.g. `{ devices: "Devices" }`. Defaults to the resource as written. */
  resourceLabels?: Record<string, string>;
  disabled?: boolean;
  /** Formats the counts. */
  locale?: string;
  labels?: Partial<ScopePickerLabels>;
  className?: string;
}

function ScopePicker({
  scopes,
  value,
  onValueChange,
  allowedScopes,
  allowAll = false,
  legend,
  hint,
  error,
  resourceLabels,
  disabled,
  locale,
  labels: labelsProp,
  className,
}: ScopePickerProps) {
  const labels = { ...defaultScopePickerLabels, ...labelsProp };
  const format = (n: number) => new Intl.NumberFormat(locale).format(n);
  const allowed = (scope: string) => !allowedScopes || allowedScopes.includes(scope);
  const picked = value ?? [];
  const groups = groupScopes(scopes);

  const set = (changed: string[], on: boolean) =>
    onValueChange(on ? [...picked, ...changed.filter((v) => !picked.includes(v))] : picked.filter((v) => !changed.includes(v)));

  const list = (
    <>
      {groups.map((group) => {
        const grantable = group.scopes.filter((s) => allowed(s.value)).map((s) => s.value);
        const count = group.scopes.filter((s) => picked.includes(s.value)).length;
        const pickedGrantable = grantable.filter((v) => picked.includes(v)).length;
        const state = pickedGrantable === 0 ? false : pickedGrantable === grantable.length ? true : "indeterminate";
        return (
          <div
            key={group.resource}
            role="group"
            aria-label={resourceLabels?.[group.resource] ?? group.resource}
            className="flex flex-col">
            <ChoiceField
              className={dense}
              label={<span className="font-bold">{resourceLabels?.[group.resource] ?? group.resource}</span>}
              trailing={`${format(count)}/${format(group.scopes.length)}`}
              control={
                <Checkbox
                  checked={state}
                  disabled={grantable.length === 0}
                  onCheckedChange={(on) => set(grantable, on === true)}
                />
              }
            />
            {/* 28 = the box 20 and its gap 8: each scope's box sits under its group's label. */}
            <div className="flex flex-col pl-7">
              {group.scopes.map((scope) => {
                const ok = allowed(scope.value);
                return (
                  <ChoiceField
                    key={scope.value}
                    className={dense}
                    label={scope.label}
                    // The string sits under the label, not at the row's end, where a narrow row would run them together.
                    description={
                      <>
                        <Code className="mt-0.5 inline-block">{scope.value}</Code>{" "}
                        <span className="block">{ok ? scope.description : labels.notAllowed}</span>
                      </>
                    }
                    control={
                      <Checkbox
                        checked={picked.includes(scope.value)}
                        disabled={!ok}
                        onCheckedChange={(on) => set([scope.value], on === true)}
                      />
                    }
                  />
                );
              })}
            </div>
          </div>
        );
      })}
      <p aria-live="polite" className="px-3 pt-1 font-sans text-[12px]/[18px] font-bold text-(--text-secondary)">
        {labels.selected(picked.length, format(picked.length))}
      </p>
    </>
  );

  if (allowAll) {
    return (
      <AllOrSomeField
          value={value === null ? null : [...value]}
          onValueChange={onValueChange}
          list={list}
          legend={legend}
          hint={hint}
          error={error}
          disabled={disabled}
          labels={{
            all: labels.all,
            allDescription: labels.allDescription,
            some: labels.some,
            someDescription: labels.someDescription,
          }}
          className={className}
        />
    );
  }

  return (
    <FieldSet legend={legend} hint={hint} error={error} disabled={disabled} className={className}>
      {list}
    </FieldSet>
  );
}

export { ScopePicker };
