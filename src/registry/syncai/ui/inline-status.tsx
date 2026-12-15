import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { StatusGlyph, type StatusGlyphStatus } from "@/registry/syncai/ui/status-glyph";

// SyncAI Component Library › Inline Status — component set 2678:674.
//
// A Status Glyph with its word, no box. Inline sits in running text and table
// cells (14, gap 8); Eyebrow sits above a title (12 bold caps, 12 glyph, gap 4).
// Only warning and danger colour the word. Everything else is a step quieter
// than body text — secondary inline, tertiary as an eyebrow — so the name next
// to it leads and a page of healthy robots stays quiet.

const inlineStatusVariants = cva("inline-flex items-center", {
  variants: {
    /** inline：14 Medium，放在句子或表格裡。eyebrow：12 粗體大寫，放在標題上方當小標。 */
    variant: {
      inline: "gap-2 text-[14px]/5 font-medium text-(--text-secondary)",
      eyebrow:
        "gap-1 text-[12px]/[18px] font-bold tracking-[1.1px] text-(--text-tertiary) uppercase [&>[data-slot=status-glyph]]:size-3 [&>[data-slot=status-glyph]_svg]:size-3",
    },
  },
  defaultVariants: { variant: "inline" },
});

const alarming: Partial<Record<StatusGlyphStatus, string>> = {
  warning: "text-(--status-warning-on-tint)",
  danger: "text-(--status-critical-on-tint)",
};

export interface InlineStatusProps extends React.ComponentProps<"span"> {
  /** 狀態，決定圖形；只有 warning、danger 會讓文字上色。 */
  status: StatusGlyphStatus;
  /** inline：14 Medium，放在句子或表格裡。eyebrow：12 粗體大寫，放在標題上方當小標。 */
  variant?: "inline" | "eyebrow";
}

function InlineStatus({ className, status, variant, children, ...props }: InlineStatusProps) {
  return (
    <span
      data-slot="inline-status"
      data-status={status}
      className={cn(inlineStatusVariants({ variant }), alarming[status], className)}
      {...props}
    >
      <StatusGlyph status={status} />
      {children}
    </span>
  );
}

export { InlineStatus };
