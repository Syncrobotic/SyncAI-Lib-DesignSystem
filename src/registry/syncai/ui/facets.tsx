"use client";

import * as React from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "./badge";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { formatCount } from "./chip-group";
import { ChoiceField, FieldSet } from "./choice-field";
import { Drawer, DrawerContent, DrawerFooter, DrawerTitle, DrawerTrigger } from "./drawer";

// Facets — Figma 2721:1094 (page "Facets" 2721:613): type=Column, Beside list,
// Show all, Phone trigger and Drawer. Column rows are 36 there too.
//
// A 256 column beside a catalog: a header ("Filters", "1 active", "8 of 24
// recordings"), then one Choice Field FieldSet per facet, 16 apart, each row a
// checkbox with its count. A facet longer than `max` shows the first few and
// "Show all 7"; a ticked row past that still shows. A row whose count is 0 is
// disabled, since picking it would empty the list.
// On a phone the same facets sit in a bottom drawer. What is ticked there is a
// draft: Done applies it, Clear All empties it, and closing any other way
// drops it, so the list behind never jumps while someone is still choosing.
// shortcut: Show all opens without Reveal — swap in Reveal once #690 lands on syncai/dev.

export interface FacetOption {
  value: string;
  label: React.ReactNode;
  count: number;
}

export interface Facet {
  key: string;
  label: React.ReactNode;
  options: FacetOption[];
}

/** Ticked values by facet key. A facet with nothing ticked can be left out. */
export type FacetValue = Record<string, string[]>;

export interface FacetsLabels {
  title?: React.ReactNode;
  active?: (count: number) => React.ReactNode;
  showAll?: (count: number) => React.ReactNode;
  showFewer?: React.ReactNode;
  done?: React.ReactNode;
  clearAll?: React.ReactNode;
}

interface FacetsCommon {
  facets: Facet[];
  value: FacetValue;
  onValueChange: (value: FacetValue) => void;
  /** The result line in the header, like "8 of 24 recordings". */
  result?: React.ReactNode;
  /** Show this many rows per facet, then "Show all". */
  max?: number;
  locale?: string;
  labels?: FacetsLabels;
}

const activeCount = (value: FacetValue) => Object.values(value).reduce((n, list) => n + list.length, 0);

function FacetGroup({
  facet,
  ticked,
  onChange,
  max,
  locale,
  labels,
  dense,
}: {
  facet: Facet;
  ticked: string[];
  onChange: (list: string[]) => void;
  max: number;
  locale?: string;
  labels?: FacetsLabels;
  dense?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const long = facet.options.length > max;
  const shown = long && !open ? facet.options.filter((o, i) => i < max || ticked.includes(o.value)) : facet.options;

  return (
    // Rows touch, as the file draws them: a facet reads as one list.
    <FieldSet legend={facet.label} className="gap-0">
      {shown.map((o) => (
        <ChoiceField
          key={o.value}
          // 36 beside a catalog, where a pointer picks; the drawer keeps 44 for a finger.
          className={dense ? "min-h-9 py-1.5" : undefined}
          label={o.label}
          trailing={formatCount(o.count, locale)}
          control={
            <Checkbox
              checked={ticked.includes(o.value)}
              disabled={o.count === 0 && !ticked.includes(o.value)}
              onCheckedChange={(on) => onChange(on ? [...ticked, o.value] : ticked.filter((v) => v !== o.value))}
            />
          }
        />
      ))}
      {long ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex w-fit cursor-pointer items-center gap-1 rounded-xs px-3 py-2 font-sans text-[12px]/[18px] font-bold text-(--brand-active) outline-none focus-visible:outline-2 focus-visible:outline-(--focus-outline)"
        >
          {open
            ? (labels?.showFewer ?? "Show fewer")
            : (labels?.showAll?.(facet.options.length) ?? `Show all ${facet.options.length}`)}
          <ChevronDown aria-hidden="true" className={cn("size-4 transition-[rotate]", open && "rotate-180")} />
        </button>
      ) : null}
    </FieldSet>
  );
}

function FacetList({
  facets,
  value,
  onValueChange,
  max = 5,
  locale,
  labels,
  dense,
}: FacetsCommon & { dense?: boolean }) {
  return (
    <>
      {facets.map((facet) => (
        <FacetGroup
          key={facet.key}
          facet={facet}
          ticked={value[facet.key] ?? []}
          onChange={(list) => onValueChange({ ...value, [facet.key]: list })}
          max={max}
          locale={locale}
          labels={labels}
          dense={dense}
        />
      ))}
    </>
  );
}

function Header({
  titleId,
  title,
  active,
  result,
}: {
  titleId: string;
  title: React.ReactNode;
  active: React.ReactNode;
  result?: React.ReactNode;
}) {
  return (
    <>
      <span id={titleId} className="font-sans text-[14px]/[20px] font-bold text-(--text-primary)">{title}</span>
      <span className="font-sans text-[12px]/[18px] text-(--text-secondary)">{active}</span>
      {result ? (
        <span className="ml-auto font-sans text-[12px]/[18px] text-(--text-secondary)" aria-live="polite">
          {result}
        </span>
      ) : null}
    </>
  );
}

export interface FacetsProps extends FacetsCommon, Omit<React.ComponentProps<"aside">, "onChange"> {}

/** The facet column beside a catalog. */
function Facets({ facets, value, onValueChange, result, max, locale, labels, className, ...props }: FacetsProps) {
  const id = React.useId();
  const n = activeCount(value);
  return (
    <aside
      data-slot="facets"
      aria-labelledby={`${id}-title`}
      className={cn("flex w-64 shrink-0 flex-col gap-4", className)}
      {...props}
    >
      <div className="flex items-baseline gap-2">
        <Header titleId={`${id}-title`} title={labels?.title ?? "Filters"} active={labels?.active?.(n) ?? `${n} active`} result={result} />
      </div>
      <FacetList
        facets={facets}
        value={value}
        onValueChange={onValueChange}
        max={max}
        locale={locale}
        labels={labels}
        dense
      />
    </aside>
  );
}

export interface FacetsDrawerProps extends FacetsCommon {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where the drawer portals to; keep it inside a themed scope. */
  container?: HTMLElement | null;
  modal?: boolean;
  /** Replaces the default "Filters" button with its active count. */
  trigger?: React.ReactElement;
  className?: string;
}

/** The same facets in a bottom drawer, for phones. Changes apply on Done. */
function FacetsDrawer({
  facets,
  value,
  onValueChange,
  max,
  locale,
  labels,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  container,
  modal,
  trigger,
  className,
}: FacetsDrawerProps) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const [draft, setDraft] = React.useState(value);
  const n = activeCount(value);

  // Every opening starts from what is applied, however it was opened.
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(value);
  }

  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };

  return (
    <Drawer open={open} onOpenChange={setOpen} modal={modal}>
      <DrawerTrigger asChild>
        {trigger ?? (
          <Button variant="secondary" size="sm">
            <SlidersHorizontal aria-hidden="true" />
            {labels?.title ?? "Filters"}
            {n > 0 ? <Badge size="sm" shape="circle" className="ml-0.5">{n}</Badge> : null}
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent
        side="bottom"
        container={container}
        showClose={false}
        aria-describedby={undefined}
        // A non-modal drawer may be open as the page loads; it must not pull focus there.
        onOpenAutoFocus={modal === false ? (e) => e.preventDefault() : undefined}
        className={cn("h-[85%] max-h-[85%] gap-0 pt-4 pb-0", className)}
      >
        <span aria-hidden="true" className="mx-auto mb-3 h-1 w-8 shrink-0 rounded-full bg-(--border)" />
        <div className="flex shrink-0 items-baseline gap-2 border-b border-(--drw-divider) pb-4">
          <DrawerTitle className="text-[14px]/[20px] font-bold text-(--text-primary)">
            {labels?.title ?? "Filters"}
          </DrawerTitle>
          <span className="font-sans text-[12px]/[18px] text-(--text-secondary)">
            {labels?.active?.(activeCount(draft)) ?? `${activeCount(draft)} active`}
          </span>
        </div>
        <div className="-mx-2 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-6">
          <FacetList facets={facets} value={draft} onValueChange={setDraft} max={max} locale={locale} labels={labels} />
        </div>
        <DrawerFooter>
          <Button
            onClick={() => {
              onValueChange(draft);
              setOpen(false);
            }}
          >
            {labels?.done ?? "Done"}
          </Button>
          <Button variant="secondary" onClick={() => setDraft({})} disabled={activeCount(draft) === 0}>
            {labels?.clearAll ?? "Clear All"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export { Facets, FacetsDrawer };
