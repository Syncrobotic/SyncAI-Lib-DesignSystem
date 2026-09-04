"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

// Figma — website file, node 958:13443 (strip), with the palette it switches
// between defined at 1275:14154 (Core Brand) and 1275:14219 (Gradient Application).
//
// Underline tabs over a hairline rule; the active brand carries a 4px gradient bar.
// Selecting a brand sets `data-brand` on the scope wrapper, which re-points
// --brand-active / --brand-active-dark / --brand-active-gradient. Everything below
// reads the accent from those, so the previews re-theme without any of them naming
// a brand. See the "Active brand" block in globals.css for why only the .light and
// .dark panel scopes re-resolve — that is what keeps the site chrome on Syncrobotic.

const brands = [
  { id: "syncrobotic", label: "SYNCROBOTIC" },
  { id: "orbie", label: "ORBIE" },
  { id: "localmind", label: "LOCALMIND" },
] as const;

export type Brand = (typeof brands)[number]["id"];

/** Wraps a page's showcase so the tab strip and the previews share one brand. */
export function BrandScope({
  defaultBrand = "syncrobotic",
  className,
  children,
}: {
  defaultBrand?: Brand;
  className?: string;
  children: React.ReactNode;
}) {
  const [brand, setBrand] = React.useState<Brand>(defaultBrand);

  return (
    <div data-brand={brand} className={cn("flex flex-col gap-16", className)}>
      {/* w-fit, not full width: Figma 958:13443 is 287px — the rule runs only
          under the tabs (4px of padding either side), not across the content.
          The grid gives every tab the width of the widest label instead of
          Figma's content-sized 114/66/99, so "ORBIE" doesn't read as a stub;
          auto-cols-fr in a fit-content container sizes all tracks to the widest
          without hard-coding a number. */}
      <div className="grid w-fit grid-flow-col auto-cols-fr items-center border-b border-(--fc-tab-rule) px-1 pb-px">
        {brands.map(({ id, label }) => {
          const isActive = id === brand;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setBrand(id)}
              className={cn(
                "relative flex h-10 cursor-pointer flex-col items-center justify-center px-4 py-2",
                "font-sans text-xs/[24px] whitespace-nowrap transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-(--brand-active)",
                isActive
                  ? "font-bold text-(--brand-active)"
                  : "text-(--fc-anchor-grey) hover:text-(--brand-active)",
              )}
            >
              {/* The invisible bold copy reserves the selected width in the same
                  grid cell, so neither the tab nor the strip resizes when the bold
                  moves from one label to another. */}
              <span className="grid">
                <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-bold">
                  {label}
                </span>
                <span className="col-start-1 row-start-1">{label}</span>
              </span>
              {/* Spans the tab, not the label — with the tabs equalised that makes
                  every bar the same width, and it is also Figma's own geometry
                  (958:13443 runs the bar the full width of the tab container). */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1 rounded-t-full shadow-[0_-2px_10px_0_rgba(59,46,143,0.3)]"
                  style={{ backgroundImage: "var(--brand-active-gradient)" }}
                />
              )}
            </button>
          );
        })}
      </div>
      {children}
    </div>
  );
}
