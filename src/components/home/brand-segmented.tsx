"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const brands = ["Syncrobotic", "Orbie", "LocalMind"] as const;

export function BrandSegmented() {
  const [active, setActive] = useState<(typeof brands)[number]>("Syncrobotic");

  return (
    <div className="inline-flex items-start gap-0 rounded-xl border border-white/60 bg-[rgba(83,71,168,0.06)] p-1 pl-3 shadow-[0_1px_2px_0_rgba(0,0,0,0.1)] backdrop-blur-[6px]">
      {brands.map((brand) => {
        const isActive = brand === active;
        return (
          <button
            key={brand}
            type="button"
            onClick={() => setActive(brand)}
            className={cn(
              "relative h-8 shrink-0 rounded-xl px-6 text-xs font-bold capitalize tracking-[0.132px] transition-colors",
              isActive
                ? "border border-[rgba(83,71,168,0.3)] px-6 text-white shadow-[0_10px_30px_-10px_rgba(45,36,99,0.4)]"
                : "text-[var(--neutral-500)] hover:text-[var(--brand-syncrobotic)]",
            )}
            style={
              isActive
                ? {
                    backgroundImage:
                      "linear-gradient(140.758deg, var(--brand-syncrobotic) 0%, var(--fc-eyebrow) 50%, var(--fc-sidebar-heading) 100%)",
                  }
                : undefined
            }
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_1px_1px_rgba(255,255,255,0.2)]"
              />
            )}
            {brand}
          </button>
        );
      })}
    </div>
  );
}
