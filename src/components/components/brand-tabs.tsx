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
      {/* Figma — website 1468:14286. A white capsule holding three equal pills;
          the active one is painted with the Primary button's own ramp, border and
          glow (--btn-gradient-primary / --btn-border-primary /
          --btn-glow-primary-default), so it re-themes with the brand for free.
          flex-1 gives the three equal widths, so unlike the old underline strip
          nothing resizes when the bold moves between labels. */}
      <div className="flex w-[360px] items-center justify-center rounded-full border border-white/80 bg-white/60 p-[3px] backdrop-blur-[6px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]">
        {brands.map(({ id, label }) => {
          const isActive = id === brand;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setBrand(id)}
              className={cn(
                "relative flex h-8 min-w-px flex-1 cursor-pointer items-center justify-center rounded-full px-4 py-2",
                "font-sans text-[12px]/[20px] whitespace-nowrap transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-active)",
                isActive ? "font-bold text-white" : "text-(--fc-anchor-grey)",
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[color:var(--btn-border-primary)] bg-[image:var(--btn-gradient-primary)] shadow-[var(--btn-glow-primary-default)]"
                />
              )}
              <span className="relative">{label}</span>
            </button>
          );
        })}
      </div>
      {children}
    </div>
  );
}
