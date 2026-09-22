"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Segmented } from "@/registry/syncai/ui/segmented";

export function PreviewPanel({
  dark,
  className,
  children,
}: {
  dark?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[240px] items-center justify-center rounded-xl border p-10",
        // Both panels carry the same 1px shadow in the file (413:14162 /
        // 413:14174). The dark one was on Tailwind's shadow-2xl, an order of
        // magnitude heavier, which read as a lighting difference between the
        // two modes rather than the same panel in two palettes.
        dark
          ? "dark border-(--neutral-700) bg-(--neutral-900) shadow-[0_1px_1px_0_rgba(0,0,0,0.08)]"
          : "light border-(--neutral-100) bg-white shadow-[0_1px_2px_0_rgba(0,0,0,0.08)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Splits "01. Sizing" into ["01", "Sizing"]; an unnumbered title keeps all of it. */
function splitTitle(title: string): [string | null, string] {
  const match = /^(\d+)\.\s*(.+)$/.exec(title);
  return match ? [match[1], match[2]] : [null, title];
}

/**
 * The heading every showcase section wears: a grey number, a brand-purple
 * label, and the rule under both. Exported because the pattern pages have
 * sections that are not previews — a table, a set of cards — and they should
 * still be the same heading rather than a second drawing of it.
 */
export function SectionHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  const [numberPart, labelPart] = splitTitle(title);
  return (
    <div className="flex items-center justify-between border-b border-(--fc-section-rule) pb-2">
      <h2 className="flex items-baseline gap-2 font-sans text-xl/[normal] tracking-[-0.02px]">
        {numberPart ? <span className="font-medium text-(--fc-section-number)">{numberPart}</span> : null}
        <span className="font-bold text-(--brand-syncrobotic)">{labelPart}</span>
      </h2>
      {children}
    </div>
  );
}

const viewTabs = [
  { value: "preview", label: "Preview" },
  { value: "code", label: "Code" },
];

export function ShowcaseSection({
  title,
  code,
  codeMeta,
  codeFooter,
  previewClassName,
  children,
}: {
  title: string;
  code: string;
  /** Top-right label in the code window's title bar. */
  codeMeta?: string;
  /** Bottom-left status text in the code window's footer. */
  codeFooter?: string;
  /** Overrides the two-up preview grid — e.g. `sm:grid-cols-1` for a demo whose
   *  popover is wider than half the content column. */
  previewClassName?: string;
  children: React.ReactNode;
}) {
  const [numberPart, labelPart] = splitTitle(title);
  const sectionNumber = numberPart;
  const sectionLabel = labelPart;
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard is unavailable over plain http or without permission; the code is
      // selectable either way, so a failed copy just leaves the label alone.
    }
  };

  return (
    <section className="flex w-full flex-col gap-8">
      <div className="flex items-center justify-between border-b border-(--fc-section-rule) pb-2">
        {/* Website file 312:5534 — the leading number is Medium and grey, the label
            Bold and brand purple, where both used to be one dark weight. Section 01
            splits them into two nodes with an 8px gap and no trailing dot; section 02
            still spells "02. " inside a single node. The colours agree, so those are
            taken as the change; 01 is followed on the dot since it is the node the
            designer just edited, and its normal leading (23px at 20px) over 02's 30px. */}
        <h2 className="flex items-baseline gap-2 font-sans text-xl/[normal] tracking-[-0.02px]">
          {sectionNumber ? (
            <span className="font-medium text-(--fc-section-number)">{sectionNumber}</span>
          ) : null}
          <span className="font-bold text-(--brand-syncrobotic)">{sectionLabel}</span>
        </h2>
        {/* Site chrome, not a preview: pin the accent so the brand tabs above
            do not recolour the page's own controls. */}
        <Segmented
          className="[--brand-active:var(--brand-syncrobotic)] [--brand-active-tint:var(--brand-active-tint)]"
          aria-label="View"
          options={viewTabs}
          value={tab}
          onValueChange={(next) => setTab(next as "preview" | "code")}
        />
      </div>

      {tab === "preview" ? (
        <div className={cn("grid w-full grid-cols-1 gap-8 sm:grid-cols-2", previewClassName)}>{children}</div>
      ) : (
        // SyncAI Design System Website › 02-1-3-component-button(code) › 41:1345
        // A code "window": traffic lights and a title in the top bar, the snippet in
        // the middle, a status line and a copy control along the bottom.
        <div className="flex w-full flex-col overflow-hidden rounded-lg border border-[rgba(59,46,143,0.2)] bg-[rgba(42,39,63,0.95)] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] backdrop-blur-[6px]">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 pt-4 pb-4">
            <div className="flex items-center gap-4">
              <div className="flex gap-1.5" aria-hidden="true">
                {/* spec-exempt（色碼）：macOS 視窗的紅黃綠燈 —— 在模仿瀏覽器視窗，
                    不是系統的語意色；收進色票只會讓這個框看起來不像視窗。 */}
                <span className="size-3 rounded-full bg-[#ff5f56]" />
                <span className="size-3 rounded-full bg-[#ffbd2e]" />
                <span className="size-3 rounded-full bg-[#27c93f]" />
              </div>
              <span className="font-sans text-[12px] font-bold leading-[16.5px] tracking-[1.1px] text-[var(--neutral-400)]">
                Implementation Guide
              </span>
            </div>
            {codeMeta ? (
              <span className="font-sans text-[12px] font-bold leading-[16.5px] tracking-[1.1px] text-[var(--brand-active-tint)]">
                {codeMeta}
              </span>
            ) : null}
          </div>

          {/* A long snippet used to make the window taller than the preview it
              belongs to, pushing the next section off the screen. The window
              keeps its height and the code scrolls inside it. */}
          <pre className="max-h-[420px] overflow-auto p-8 font-mono text-[14px] leading-[22.75px] text-[var(--brand-active-tint)]">
            <code>{code}</code>
          </pre>

          <div className="flex items-center justify-between border-t border-white/10 bg-white/5 px-6 pt-3 pb-3">
            <span className="font-sans text-[10px] font-medium leading-[15px] text-[var(--neutral-500)]">{codeFooter}</span>
            <button
              type="button"
              onClick={copy}
              className="flex cursor-pointer items-center gap-2 rounded-xs font-sans text-[12px] font-bold leading-[16.5px] text-[var(--neutral-400)] outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
              {copied ? "Copied" : "Copy code"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
