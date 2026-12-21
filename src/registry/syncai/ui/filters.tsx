"use client";

import * as React from "react";
import { Check, ChevronLeft, Plus, Search, X, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { chipVariants } from "./chip";
import { ChipGroup } from "./chip-group";
import { Input } from "./input";
import { menuItemClass, menuSeparatorClass } from "./menu";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

// Filters — Figma 2722:519 (page "Filters" 2722:2): Empty, Applied, Modified,
// Picker open, and the picker's later steps drawn from code, Operator step
// (2906:9617) and Value step (2906:9747).
//
// A query built from rule chips joined by "and". + Filter opens a picker that
// walks field, then operator, then value; a chip opens the same picker on its
// own rule, and its cross takes the rule away. Every value is a list of
// strings, whatever the field, so one URL format and one matcher cover all five
// field types: `?battery=lt:20&site=any_of:north,south`. FilterViews is the row
// of saved views above it.
// shortcut: Clear All and Reset appear without Reveal — fade them once #690 lands on syncai/dev.

/* ---------------------------------------------------------------------------
 * The query model
 * ------------------------------------------------------------------------- */

export interface FilterOption {
  value: string;
  label: string;
}

interface FieldBase {
  /** The URL key and the row property it reads. */
  key: string;
  label: string;
  icon?: LucideIcon;
}

export type FilterField =
  | (FieldBase & { type: "text" })
  | (FieldBase & {
      type: "option";
      /** Option values must not contain commas: the URL joins them with one. */
      options: FilterOption[];
      /** Lets a rule hold several values: "is any of" instead of "is". */
      multiple?: boolean;
    })
  | (FieldBase & { type: "number"; unit?: string; min?: number; max?: number; step?: number })
  | (FieldBase & { type: "date" })
  | (FieldBase & { type: "boolean" });

export type FilterOperator =
  | "contains"
  | "not_contains"
  | "is"
  | "is_not"
  | "any_of"
  | "none_of"
  | "eq"
  | "neq"
  | "lt"
  | "gt"
  | "between"
  | "before"
  | "after"
  | "is_true"
  | "is_false";

/** One condition. Numbers are written as strings, dates as yyyy-mm-dd. */
export interface FilterRule {
  field: string;
  operator: FilterOperator;
  value: string[];
}

export interface FilterView {
  id: string;
  label: string;
  rules: FilterRule[];
}

/** The operators a field offers, in the order the picker lists them. */
export function operatorsFor(field: FilterField): FilterOperator[] {
  switch (field.type) {
    case "text":
      return ["contains", "not_contains", "is"];
    case "option":
      return field.multiple ? ["any_of", "none_of"] : ["is", "is_not"];
    case "number":
      return ["eq", "neq", "lt", "gt", "between"];
    case "date":
      return ["is", "before", "after", "between"];
    case "boolean":
      return ["is_true", "is_false"];
  }
}

const needs = (operator: FilterOperator) =>
  operator === "is_true" || operator === "is_false" ? 0 : operator === "between" ? 2 : 1;

/** A rule with every value its operator needs. */
export function isComplete(rule: FilterRule) {
  const n = needs(rule.operator);
  if (n === 0) return true;
  const filled = rule.value.filter((v) => v.trim() !== "");
  return n === 2 ? filled.length === 2 : filled.length >= 1;
}

const day = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** Whether one row value passes one rule. Incomplete rules pass everything. */
export function matchRule(field: FilterField, rule: FilterRule, raw: unknown): boolean {
  if (!isComplete(rule)) return true;
  const [a, b] = rule.value;
  switch (field.type) {
    case "text": {
      const s = String(raw ?? "").toLowerCase();
      const q = a.trim().toLowerCase();
      if (rule.operator === "is") return s === q;
      return rule.operator === "contains" ? s.includes(q) : !s.includes(q);
    }
    case "option": {
      const s = String(raw ?? "");
      if (rule.operator === "is" || rule.operator === "any_of") return rule.value.includes(s);
      return !rule.value.includes(s);
    }
    case "number": {
      const n = Number(raw);
      if (raw === null || raw === undefined || Number.isNaN(n)) return false;
      const x = Number(a);
      if (rule.operator === "eq") return n === x;
      if (rule.operator === "neq") return n !== x;
      if (rule.operator === "lt") return n < x;
      if (rule.operator === "gt") return n > x;
      return n >= Math.min(x, Number(b)) && n <= Math.max(x, Number(b));
    }
    case "date": {
      if (raw === null || raw === undefined) return false;
      const d = raw instanceof Date ? raw : new Date(raw as string | number);
      if (Number.isNaN(d.getTime())) return false;
      // Compared as yyyy-mm-dd strings, which sort the way days do.
      const s = typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : day(d);
      if (rule.operator === "is") return s === a;
      if (rule.operator === "before") return s < a;
      if (rule.operator === "after") return s > a;
      return s >= (a < b ? a : b) && s <= (a < b ? b : a);
    }
    case "boolean":
      return rule.operator === "is_true" ? Boolean(raw) : !raw;
  }
}

/** The rows that pass every rule: rules are combined with AND. */
export function filterRows<T>(
  rows: T[],
  rules: FilterRule[],
  fields: FilterField[],
  get: (row: T, key: string) => unknown = (row, key) => (row as Record<string, unknown>)[key],
): T[] {
  const live = rules.flatMap((rule) => {
    const field = fields.find((f) => f.key === rule.field);
    return field ? [{ rule, field }] : [];
  });
  return rows.filter((row) => live.every(({ rule, field }) => matchRule(field, rule, get(row, field.key))));
}

/** `field=operator:value`, values joined by commas; incomplete rules are left out. */
export function toSearchParams(rules: FilterRule[]) {
  const params = new URLSearchParams();
  for (const rule of rules) {
    if (isComplete(rule)) params.append(rule.field, `${rule.operator}${rule.value.length ? ":" + rule.value.join(",") : ""}`);
  }
  return params;
}

/** Reads rules back from a URL. Keys that are not fields, and broken rules, are skipped. */
export function fromSearchParams(params: URLSearchParams, fields: FilterField[]): FilterRule[] {
  const rules: FilterRule[] = [];
  for (const [key, raw] of params) {
    const field = fields.find((f) => f.key === key);
    if (!field) continue;
    const colon = raw.indexOf(":");
    const operator = (colon < 0 ? raw : raw.slice(0, colon)) as FilterOperator;
    if (!operatorsFor(field).includes(operator)) continue;
    const rest = colon < 0 ? "" : raw.slice(colon + 1);
    // Typed text keeps its commas; every other type is a list.
    const value = needs(operator) === 0 ? [] : field.type === "text" ? [rest] : rest.split(",");
    const rule = { field: key, operator, value };
    if (isComplete(rule)) rules.push(rule);
  }
  return rules;
}

const canonical = (rules: FilterRule[]) =>
  rules
    .map((r) => JSON.stringify([r.field, r.operator, r.operator === "between" ? r.value : [...r.value].sort()]))
    .sort()
    .join("|");

/** The same conditions, in any order. */
export function rulesEqual(a: FilterRule[], b: FilterRule[]) {
  return canonical(a) === canonical(b);
}

/* ---------------------------------------------------------------------------
 * Words
 * ------------------------------------------------------------------------- */

export const defaultFilterLabels = {
  filter: "Filter",
  clearAll: "Clear All",
  and: "and",
  searchFields: "Filter by…",
  noFields: "No matching fields",
  apply: "Apply",
  back: "Back",
  from: "From",
  to: "To",
  value: "Value",
  edit: (rule: string) => `Edit ${rule}`,
  remove: (rule: string) => `Remove ${rule}`,
  operators: {
    contains: "contains",
    not_contains: "does not contain",
    is: "is",
    is_not: "is not",
    // Figma writes "Site is North campus +2": a list reads as "is" too.
    any_of: "is",
    none_of: "is not",
    eq: "is",
    neq: "is not",
    lt: "is below",
    gt: "is above",
    between: "is between",
    before: "is before",
    after: "is after",
    is_true: "is yes",
    is_false: "is no",
  } satisfies Record<FilterOperator, string>,
};
export type FilterLabels = typeof defaultFilterLabels;

/** The chip's words: "Battery is below 20%", "Site is North campus +2". */
export function describeValue(field: FilterField, rule: FilterRule, locale?: string) {
  const [a, b] = rule.value;
  switch (field.type) {
    case "text":
      return a ?? "";
    case "option": {
      const name = (v: string) => field.options.find((o) => o.value === v)?.label ?? v;
      return rule.value.length > 1 ? `${name(a)} +${rule.value.length - 1}` : a ? name(a) : "";
    }
    case "number": {
      const n = (v: string) => new Intl.NumberFormat(locale).format(Number(v));
      const unit = field.unit ?? "";
      return rule.operator === "between" ? `${n(a)}–${n(b)}${unit}` : `${n(a)}${unit}`;
    }
    case "date": {
      const f = (v: string) =>
        new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(parseDay(v));
      return rule.operator === "between" ? `${f(a)} – ${f(b)}` : f(a);
    }
    case "boolean":
      return "";
  }
}

function describeRule(field: FilterField, rule: FilterRule, labels: FilterLabels, locale?: string) {
  return [field.label, labels.operators[rule.operator], describeValue(field, rule, locale)].filter(Boolean).join(" ");
}

/* ---------------------------------------------------------------------------
 * The picker
 * ------------------------------------------------------------------------- */

interface ListItem {
  value: string;
  label: string;
  icon?: LucideIcon;
  checked?: boolean;
}

/** A listbox driven by ↑ ↓ and Enter from its search box, or from itself when it has none. */
function PickList({
  items,
  onPick,
  label,
  search,
  empty,
  multiple,
}: {
  items: ListItem[];
  onPick: (value: string) => void;
  label: string;
  search?: string;
  empty?: string;
  multiple?: boolean;
}) {
  const id = React.useId();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const q = query.trim().toLowerCase();
  const shown = q ? items.filter((i) => i.label.toLowerCase().includes(q)) : items;
  const current = Math.min(active, shown.length - 1);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const move = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: shown.length - 1 }[event.key];
    if (move !== undefined) {
      event.preventDefault();
      setActive(Math.max(0, Math.min(move, shown.length - 1)));
    } else if (event.key === "Enter" && shown[current]) {
      event.preventDefault();
      onPick(shown[current].value);
    }
  };
  const activeId = shown[current] ? `${id}-${current}` : undefined;
  // React only honours autoFocus on form controls, so the bare list focuses itself.
  const listRef = React.useRef<HTMLDivElement>(null);
  const bare = search === undefined;
  React.useEffect(() => {
    if (bare) listRef.current?.focus();
  }, [bare]);

  return (
    <div className="flex flex-col gap-0.5">
      {search !== undefined ? (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--text-secondary)" aria-hidden="true" />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={id}
              aria-activedescendant={activeId}
              aria-label={search}
              placeholder={search}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              className="h-9 w-full bg-transparent pr-3 pl-9 font-sans text-[14px] text-(--text-primary) outline-none placeholder:text-(--text-secondary)"
            />
          </div>
          <div className={menuSeparatorClass} style={{ marginBlock: 4 }} />
        </>
      ) : null}
      <div
        ref={listRef}
        id={id}
        role="listbox"
        aria-label={label}
        aria-multiselectable={multiple || undefined}
        // Without a search box the list takes the keys itself.
        tabIndex={search === undefined ? 0 : undefined}
        aria-activedescendant={search === undefined ? activeId : undefined}
        onKeyDown={search === undefined ? onKeyDown : undefined}
        className="flex max-h-64 flex-col gap-0.5 overflow-y-auto rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-(--focus-outline)"
      >
        {shown.length === 0 ? (
          <p role="status" className="px-2 py-1 font-sans text-[12px] text-(--text-secondary)">
            {empty}
          </p>
        ) : null}
        {shown.map((item, i) => {
          const Icon = item.icon;
          return (
            <div
              key={item.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={multiple ? Boolean(item.checked) : i === current}
              data-highlighted={i === current ? "" : undefined}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onPick(item.value)}
              className={cn(menuItemClass, "min-h-9")}
            >
              {/* Context Menu's Checkbox row: the tick leads, and keeps its place when off. */}
              {multiple ? <Check aria-hidden="true" className={cn(!item.checked && "invisible")} /> : null}
              {Icon ? <Icon aria-hidden="true" /> : null}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type Step = "field" | "operator" | "value";

function ValueStep({
  field,
  draft,
  setDraft,
  onApply,
  labels,
}: {
  field: FilterField;
  draft: FilterRule;
  setDraft: (rule: FilterRule) => void;
  onApply: (rule: FilterRule) => void;
  labels: FilterLabels;
}) {
  const ready = isComplete(draft);
  const set = (i: number, v: string) => {
    const value = [...draft.value];
    value[i] = v;
    setDraft({ ...draft, value });
  };
  const apply = (
    <Button type="submit" size="sm" disabled={!ready} className="w-full">
      {labels.apply}
    </Button>
  );

  if (field.type === "option") {
    const pick = (v: string) => {
      if (!field.multiple) return onApply({ ...draft, value: [v] });
      setDraft({ ...draft, value: draft.value.includes(v) ? draft.value.filter((x) => x !== v) : [...draft.value, v] });
    };
    return (
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) onApply(draft);
        }}
      >
        <PickList
          label={field.label}
          multiple={field.multiple}
          items={field.options.map((o) => ({ ...o, checked: draft.value.includes(o.value) }))}
          onPick={pick}
        />
        {field.multiple ? apply : null}
      </form>
    );
  }

  if (field.type === "date") {
    const range = draft.operator === "between";
    const [a, b] = draft.value;
    return (
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) onApply(draft);
        }}
      >
        {range ? (
          <Calendar
            mode="range"
            selected={{ from: a ? parseDay(a) : undefined, to: b ? parseDay(b) : undefined }}
            onSelect={(r) => setDraft({ ...draft, value: [r?.from ? day(r.from) : "", r?.to ? day(r.to) : ""] })}
            defaultMonth={a ? parseDay(a) : undefined}
          />
        ) : (
          <Calendar
            mode="single"
            selected={a ? parseDay(a) : undefined}
            onSelect={(d) => setDraft({ ...draft, value: d ? [day(d)] : [] })}
            defaultMonth={a ? parseDay(a) : undefined}
          />
        )}
        {apply}
      </form>
    );
  }

  // Text and number: one box, or two for "between".
  const number = field.type === "number";
  const box = (i: number, name: string) => (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <Input
        autoFocus={i === 0}
        inputSize="sm"
        aria-label={name}
        type={number ? "number" : "text"}
        inputMode={number ? "decimal" : undefined}
        min={number ? field.min : undefined}
        max={number ? field.max : undefined}
        step={number ? field.step : undefined}
        value={draft.value[i] ?? ""}
        onChange={(event) => set(i, event.target.value)}
      />
      {number && field.unit ? <span className="font-sans text-[14px] text-(--text-secondary)">{field.unit}</span> : null}
    </div>
  );
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) onApply({ ...draft, value: draft.value.map((v) => v.trim()) });
      }}
    >
      {draft.operator === "between" ? (
        <div className="flex flex-col gap-2">
          {box(0, labels.from)}
          {box(1, labels.to)}
        </div>
      ) : (
        box(0, field.label)
      )}
      {apply}
    </form>
  );
}

function RulePicker({
  fields,
  rule,
  onApply,
  trigger,
  labels,
  label,
  container,
}: {
  fields: FilterField[];
  /** The rule being edited; without one the picker starts from the field. */
  rule?: FilterRule;
  onApply: (rule: FilterRule) => void;
  trigger: React.ReactElement;
  labels: FilterLabels;
  label: string;
  container?: HTMLElement | null;
}) {
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<Step>("field");
  const [draft, setDraft] = React.useState<FilterRule>({ field: "", operator: "is", value: [] });
  const field = fields.find((f) => f.key === draft.field);

  const onOpenChange = (next: boolean) => {
    if (next) {
      // A chip opens on its own value; + Filter opens on the list of fields.
      setDraft(rule ?? { field: "", operator: "is", value: [] });
      setStep(rule ? (needs(rule.operator) === 0 ? "operator" : "value") : "field");
    }
    setOpen(next);
  };
  const apply = (r: FilterRule) => {
    onApply(r);
    setOpen(false);
  };
  const back = () => setStep((s) => (s === "value" ? "operator" : "field"));
  // Radix can hold on to the first render's Escape handler, so it reads the step from here.
  const stepRef = React.useRef(step);
  React.useEffect(() => {
    stepRef.current = step;
  }, [step]);

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        container={container}
        align="start"
        aria-label={label}
        className={cn("w-60", step === "value" && field?.type === "date" && "w-auto")}
        // Escape walks back a step before it closes the picker.
        onEscapeKeyDown={(event) => {
          if (stepRef.current !== "field") {
            event.preventDefault();
            back();
          }
        }}
      >
        {step !== "field" && field ? (
          <button
            type="button"
            onClick={back}
            aria-label={`${labels.back}: ${field.label}`}
            className="flex items-center gap-1 self-start rounded-sm px-1 py-1 font-sans text-[12px]/[16px] font-bold text-(--text-secondary) outline-none hover:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-(--focus-outline)"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            {step === "value" ? `${field.label} ${labels.operators[draft.operator]}` : field.label}
          </button>
        ) : null}

        {step === "field" ? (
          <PickList
            label={labels.filter}
            search={labels.searchFields}
            empty={labels.noFields}
            items={fields.map((f) => ({ value: f.key, label: f.label, icon: f.icon }))}
            onPick={(key) => {
              const f = fields.find((x) => x.key === key)!;
              setDraft({ field: key, operator: operatorsFor(f)[0], value: [] });
              setStep("operator");
            }}
          />
        ) : null}

        {step === "operator" && field ? (
          <PickList
            label={field.label}
            items={operatorsFor(field).map((op) => ({ value: op, label: labels.operators[op] }))}
            onPick={(op) => {
              const operator = op as FilterOperator;
              // A list stays a list, a range starts over.
              const keep = field.type === "option" || (needs(operator) === needs(draft.operator) && needs(operator) > 0);
              const next = { ...draft, operator, value: keep ? draft.value : [] };
              if (needs(operator) === 0) return apply(next);
              setDraft(next);
              setStep("value");
            }}
          />
        ) : null}

        {step === "value" && field ? (
          <ValueStep field={field} draft={draft} setDraft={setDraft} onApply={apply} labels={labels} />
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

/* ---------------------------------------------------------------------------
 * Filters
 * ------------------------------------------------------------------------- */

export interface FiltersProps extends Omit<React.ComponentProps<"div">, "defaultValue"> {
  fields: FilterField[];
  /** The rules, when the caller keeps them (in the URL, say). */
  value?: FilterRule[];
  defaultValue?: FilterRule[];
  onValueChange?: (rules: FilterRule[]) => void;
  /** The line at the end of the bar, like "16 of 40 robots". */
  result?: React.ReactNode;
  labels?: Partial<FilterLabels>;
  /** BCP 47 tag for numbers and dates; the browser's when left out. */
  locale?: string;
  /** Where the picker mounts; `document.body` by default. */
  container?: HTMLElement | null;
}

function Filters({
  fields,
  value,
  defaultValue,
  onValueChange,
  result,
  labels: labelsProp,
  locale,
  container,
  className,
  ...props
}: FiltersProps) {
  const labels = { ...defaultFilterLabels, ...labelsProp, operators: { ...defaultFilterLabels.operators, ...labelsProp?.operators } };
  const [inner, setInner] = React.useState(defaultValue ?? []);
  const rules = value ?? inner;
  const set = (next: FilterRule[]) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <div
      data-slot="filters"
      role="group"
      aria-label={labels.filter}
      className={cn("flex w-full items-start gap-8", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {rules.map((rule, i) => {
          const field = fields.find((f) => f.key === rule.field);
          if (!field) return null;
          const text = describeRule(field, rule, labels, locale);
          return (
            <React.Fragment key={`${rule.field}-${i}`}>
              {i > 0 ? <span className="font-sans text-[12px]/[18px] text-(--text-secondary)">{labels.and}</span> : null}
              <span
                data-slot="filter-rule"
                className={cn(chipVariants({ variant: "secondary", size: "sm" }), "my-1.5 gap-2 pr-1")}
              >
                <RulePicker
                  fields={fields}
                  rule={rule}
                  labels={labels}
                  label={text}
                  container={container}
                  onApply={(r) => set(rules.map((x, j) => (j === i ? r : x)))}
                  trigger={
                    <button
                      type="button"
                      aria-label={labels.edit(text)}
                      className="cursor-pointer rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-(--focus-outline)"
                    >
                      {text}
                    </button>
                  }
                />
                <button
                  type="button"
                  aria-label={labels.remove(text)}
                  onClick={() => set(rules.filter((_, j) => j !== i))}
                  // Figma's cross: a 12 glyph in a 16 disc of the chip's own colour.
                  className="flex size-4 cursor-pointer items-center justify-center rounded-full bg-current outline-none focus-visible:outline-2 focus-visible:outline-(--focus-outline)"
                >
                  <X className="size-3 text-(--bg-elevated)" strokeWidth={3} aria-hidden="true" />
                </button>
              </span>
            </React.Fragment>
          );
        })}
        <RulePicker
          fields={fields}
          labels={labels}
          label={labels.filter}
          container={container}
          onApply={(r) => set([...rules, r])}
          trigger={
            <Button variant="secondary" size="sm">
              <Plus aria-hidden="true" />
              {labels.filter}
            </Button>
          }
        />
        {rules.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => set([])}>
            {labels.clearAll}
          </Button>
        ) : null}
      </div>
      {result ? (
        <span className="shrink-0 font-sans text-[12px]/[32px] text-(--text-secondary)" aria-live="polite">
          {result}
        </span>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * FilterViews
 * ------------------------------------------------------------------------- */

export const defaultFilterViewsLabels = {
  savedViews: "Saved views",
  modified: "Modified",
  reset: "Reset",
  saveView: "Save View",
  viewName: "View name",
  save: "Save",
};
export type FilterViewsLabels = typeof defaultFilterViewsLabels;

export interface FilterViewsProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  views: FilterView[];
  /** The rules on the bar now; the view holding the same rules is the picked one. */
  rules: FilterRule[];
  onSelect: (view: FilterView) => void;
  /** Shows Save View while the bar holds rules no view has. */
  onSave?: (label: string, rules: FilterRule[]) => void;
  labels?: Partial<FilterViewsLabels>;
  /** Where the Save View box mounts; `document.body` by default. */
  container?: HTMLElement | null;
}

function FilterViews({ views, rules, onSelect, onSave, labels: labelsProp, container, className, ...props }: FilterViewsProps) {
  const labels = { ...defaultFilterViewsLabels, ...labelsProp };
  const [picked, setPicked] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [name, setName] = React.useState("");

  const match = views.find((v) => rulesEqual(v.rules, rules));
  const left = !match ? views.find((v) => v.id === picked) : undefined;

  return (
    <div data-slot="filter-views" className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      <ChipGroup
        aria-label={labels.savedViews}
        size="sm"
        options={views.map((v) => ({ value: v.id, label: v.label }))}
        value={match?.id ?? ""}
        onValueChange={(id) => {
          setPicked(id);
          onSelect(views.find((v) => v.id === id)!);
        }}
      />
      {left ? (
        // A view was picked and the bar has moved on from it.
        <>
          <span className="font-sans text-[12px]/[18px] text-(--text-secondary)">{labels.modified}</span>
          <Button variant="ghost" size="sm" onClick={() => onSelect(left)}>
            {labels.reset}
          </Button>
        </>
      ) : !match && rules.length > 0 && onSave ? (
        <Popover
          open={saving}
          onOpenChange={(next) => {
            setSaving(next);
            setName("");
          }}
        >
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm">
              {labels.saveView}
            </Button>
          </PopoverTrigger>
          <PopoverContent container={container} align="start" aria-label={labels.saveView} className="w-60">
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!name.trim()) return;
                onSave(name.trim(), rules);
                setSaving(false);
              }}
            >
              <Input
                autoFocus
                inputSize="sm"
                aria-label={labels.viewName}
                placeholder={labels.viewName}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <Button type="submit" size="sm" disabled={!name.trim()}>
                {labels.save}
              </Button>
            </form>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}

export { Filters, FilterViews };
