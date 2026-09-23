"use client";

import { Children, isValidElement, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Segmented } from "@/registry/syncai/ui/segmented";

/**
 * 一個示範面板。頁面照舊同時寫亮色與深色兩塊，由這裡決定顯示哪一塊：
 * 跟當下主題不符的那一塊不渲染。
 *
 * 理由是切到深色之後，並排的那半邊白色不再是說明而是噪音 —— 讀者是來看元件
 * 的，不是來看主題比較的，而比較本來就有右上角那顆月亮可以按。
 *
 * `both` 是逃生口，給「主題本身就是內容」的地方用：Color 頁的中性色階、
 * Elevation 的陰影對照，那些段落的兩排就是要同時看得到。
 */
/** 伺服器繪製時是 false，掛載之後是 true —— 用來擋住主題造成的 hydration 不一致，
 *  而且不必在 effect 裡 setState。 */
function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * 這一塊該不該畫出來。PreviewPanel 自己用，也給那幾頁自己捲的示範框用
 * （Card 頁的 Scope、Chart 頁的 ChartCard）—— 判斷只有一份。
 */
export function usePanelVisible(dark?: boolean, both?: boolean) {
  const { resolvedTheme } = useTheme();
  // 伺服器與第一次繪製時還不知道主題；先照亮色那一份畫，避免 hydration 不一致。
  const isDark = useIsClient() && resolvedTheme === "dark";
  return Boolean(both) || Boolean(dark) === isDark;
}

/**
 * 只有 token 範圍、沒有框沒有底的那一種示範塊（Card 頁用）。
 *
 * 它是元件而不是把 usePanelVisible 直接搬去頁面裡用 —— 那些頁是 server
 * component，hook 過不了那條界線（會變成「從伺服器呼叫 client function」）。
 * 元件可以過，所以判斷留在這一側。
 */
export function PanelScope({
  dark,
  both,
  className,
  children,
}: {
  dark?: boolean;
  both?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  if (!usePanelVisible(dark, both)) return null;
  return <div className={cn(dark ? "dark" : "light", className)}>{children}</div>;
}

export function PreviewPanel({
  dark,
  both,
  className,
  children,
}: {
  dark?: boolean;
  /** 不跟著主題走，兩塊都留著。 */
  both?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  if (!usePanelVisible(dark, both)) return null;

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
          : "light border-(--neutral-100) bg-(--bg-surface) shadow-[0_1px_2px_0_rgba(0,0,0,0.08)]",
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
        <span className="font-bold text-(--fc-brand-ink)">{labelPart}</span>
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
  const { resolvedTheme } = useTheme();
  const isDark = useIsClient() && resolvedTheme === "dark";
  // 數這一段實際會畫出幾塊面板：跟著主題之後通常是一塊。
  const visiblePanels = Children.toArray(children).filter((child) => {
    if (!isValidElement<{ dark?: boolean; both?: boolean }>(child)) return true;
    if (child.props.both) return true;
    if (typeof child.props.dark === "undefined" && !isDark) return true;
    return Boolean(child.props.dark) === isDark;
  }).length;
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
          <span className="font-bold text-(--fc-brand-ink)">{sectionLabel}</span>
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
        <div
          className={cn(
            "grid w-full grid-cols-1 gap-8",
            // 兩塊都在時才分欄：跟著主題之後多數區段只剩一塊，留著兩欄會讓
            // 示範縮在左半邊、右半邊開天窗。
            visiblePanels > 1 && "sm:grid-cols-2",
            previewClassName,
          )}
        >
          {children}
        </div>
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
            <span className="font-sans text-[10px] font-medium leading-[15px] text-[var(--neutral-400)]">{codeFooter}</span>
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
