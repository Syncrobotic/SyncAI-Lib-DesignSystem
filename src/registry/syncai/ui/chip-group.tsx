"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Chip, chipVariants } from "./chip";

// Chip Group — Figma 2679:465 (page "Chip Group" 2679:260): Single, Multiple,
// Overflow, Expanded and Saved views.
//
// A row of Secondary md chips, 8 apart and wrapping; a picked one takes the
// filled look Chip already gives `selected`. The count sits in the label, as
// the file writes "Detection 42". Single keeps one picked and never none, so
// give it an "All"; multiple toggles. `max` folds the rest behind "+3 more",
// but a picked chip past the fold still shows. With `href` on the options it
// is a row of filter links instead, and the current one is aria-current.
// shortcut: the fold opens without Reveal — swap in Reveal once #690 lands on syncai/dev.

/** A count for a chip or a facet: grouped, and compact from 10,000 on ("12K"). */
export function formatCount(value: number, locale?: string) {
  return new Intl.NumberFormat(locale, value >= 10_000 ? { notation: "compact" } : undefined).format(value);
}

export interface ChipGroupOption {
  value: string;
  label: React.ReactNode;
  count?: number;
  /** Makes the chip a link; the group becomes filter links. */
  href?: string;
}

interface ChipGroupBaseProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  options: ChipGroupOption[];
  /** Show this many, then "+N more". */
  max?: number;
  locale?: string;
  labels?: { more?: (hidden: number) => string; less?: string };
  /** Size of every chip. */
  size?: "sm" | "md";
}

export type ChipGroupProps = ChipGroupBaseProps &
  (
    | { multiple?: false; value: string; onValueChange?: (value: string) => void }
    | { multiple: true; value: string[]; onValueChange?: (value: string[]) => void }
  );

function ChipGroup(props: ChipGroupProps) {
  const { options, max, locale, labels, size = "md", className, multiple, value, onValueChange, ...rest } = props;
  const [open, setOpen] = React.useState(false);
  const picked = (v: string) => (multiple ? (value as string[]).includes(v) : value === v);

  const folded = max !== undefined && !open && options.length > max;
  const shown = folded ? options.filter((o, i) => i < max || picked(o.value)) : options;
  const hidden = options.length - shown.length;

  const pick = (v: string) => {
    if (multiple) {
      const list = value as string[];
      (onValueChange as (v: string[]) => void)?.(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
    } else if (v !== value) {
      (onValueChange as (v: string) => void)?.(v);
    }
  };

  const text = (o: ChipGroupOption) => (
    <>
      {o.label}
      {o.count !== undefined ? (
        <>
          {" "}
          <span className="tabular-nums">{formatCount(o.count, locale)}</span>
        </>
      ) : null}
    </>
  );

  return (
    <div data-slot="chip-group" role="group" className={cn("flex flex-wrap gap-2", className)} {...rest}>
      {shown.map((o) =>
        o.href ? (
          <a
            key={o.value}
            href={o.href}
            aria-current={picked(o.value) ? "page" : undefined}
            className={chipVariants({ variant: "secondary", size, selected: picked(o.value), interactive: true })}
          >
            {text(o)}
          </a>
        ) : (
          <Chip key={o.value} variant="secondary" size={size} selected={picked(o.value)} onClick={() => pick(o.value)}>
            {text(o)}
          </Chip>
        ),
      )}
      {folded && hidden > 0 ? (
        <Chip variant="secondary" size={size} onClick={() => setOpen(true)} aria-expanded={false}>
          {labels?.more?.(hidden) ?? `+${hidden} more`}
        </Chip>
      ) : null}
      {open && max !== undefined && options.length > max ? (
        <Chip variant="secondary" size={size} onClick={() => setOpen(false)} aria-expanded>
          {labels?.less ?? "Show fewer"}
        </Chip>
      ) : null}
    </div>
  );
}

export { ChipGroup };
