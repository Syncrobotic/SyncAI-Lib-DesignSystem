"use client";

import * as React from "react";
import { CircleAlert, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Input, type InputProps } from "@/registry/syncai/ui/input";

/* ---------------------------------------------------------------------------
 * SearchInput — the Input field with the affordances a search field carries:
 * a leading magnifier, and a clear button once there is something to clear.
 *
 * Both glyphs are inset from --in-px, the field's own horizontal padding, so
 * they stay aligned with the text at either mode's padding (17 light, 21 dark)
 * rather than at a number copied from one of them.
 *
 * Both sit at z-10. Input carries backdrop-blur, which makes it a stacking
 * context that paints above earlier siblings — on dark its fill is translucent
 * so a glyph behind it still showed through, but on light it is opaque and the
 * magnifier simply vanished.
 * ------------------------------------------------------------------------- */

export interface SearchInputProps extends Omit<InputProps, "value" | "onChange" | "type"> {
  value: string;
  onValueChange: (value: string) => void;
  /** Accessible name for the clear button. */
  clearLabel?: string;
}

function SearchInput({
  value,
  onValueChange,
  clearLabel = "清除搜尋",
  className,
  ...props
}: SearchInputProps) {
  const canClear = value.length > 0;
  // aria-invalid drives the error glyph, so a caller marks the field invalid
  // once and gets both the field's error treatment and the glyph.
  const invalid = props["aria-invalid"] === true || props["aria-invalid"] === "true";

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-[var(--in-px)] z-10 size-5 -translate-y-1/2 text-[color:var(--in-placeholder)]"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(
          "pl-[calc(var(--in-px)+28px)]",
          // spec-exempt（間距）：下面的 68 是「清除鍵 + 錯誤圖示」並排時算出來的
          // 讓位寬度，在 4 的格線上，但不等於任何一個間距 token。
          // Room for whichever affordances are showing. An invalid query that
          // still has text in it is exactly the one worth clearing, so the two
          // sit side by side rather than one replacing the other.
          // aria-invalid: so these replace Input's own error padding rather than
          // losing to it on specificity.
          invalid ? (canClear ? "aria-invalid:pr-[68px]" : "aria-invalid:pr-10") : canClear ? "pr-10" : undefined,
          // This field draws its glyph as an element beside the clear button, so
          // it keeps Input's surface and drops Input's background glyph.
          // Position and size too: left alone, the glyph's 20px box would shrink
          // the dark gradient into a square at the right edge.
          "aria-invalid:bg-[image:var(--in-bg-image)] aria-invalid:bg-[position:0_0] aria-invalid:bg-[size:100%_100%]",
          // Safari draws its own clear glyph on type=search; this one is ours.
          "[&::-webkit-search-cancel-button]:appearance-none",
          className,
        )}
        {...props}
      />
      {canClear ? (
        <button
          type="button"
          onClick={() => onValueChange("")}
          aria-label={clearLabel}
          data-slot="search-input-clear"
          className={cn(
            "absolute top-1/2 z-10 flex size-5 -translate-y-1/2 items-center justify-center",
            "rounded-xs text-[color:var(--in-placeholder)] opacity-70 transition-opacity",
            "hover:opacity-100 focus-visible:opacity-100",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline)",
            invalid ? "right-10" : "right-3",
          )}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}
      {invalid ? (
        <CircleAlert
          className="pointer-events-none absolute top-1/2 right-3 z-10 size-5 -translate-y-1/2 text-[color:var(--in-error)]"
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}

export { SearchInput };
