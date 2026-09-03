import { CopyValue } from "@/components/foundations/copy-value";
import { Reveal } from "@/components/motion/reveal";

type BreakpointRow = {
  token: string;
  width: string;
  widthMuted?: boolean;
  columns: string;
  gutter: string;
};

const breakpointScale: BreakpointRow[] = [
  { token: "BK-Wide", width: "1440px", columns: "12 Columns", gutter: "40px" },
  { token: "BK-Desktop", width: "1200px", columns: "12 Columns", gutter: "32px" },
  { token: "BK-Tablet", width: "768px", columns: "8 Columns", gutter: "24px" },
  { token: "BK-Mobile", width: "滿版 (100%)", widthMuted: true, columns: "4 Columns", gutter: "16px" },
];

const tableGridCols = "grid-cols-[6fr_7fr_5fr_5fr]";

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
        {title}
      </h3>
    </div>
  );
}

function BreakpointRowView({ row }: { row: BreakpointRow }) {
  return (
    <div className={`grid ${tableGridCols} items-center gap-x-4 border-t border-[#f3f4f6] px-6 py-5 first:border-t-0`}>
      <span className="font-sans text-sm text-(--brand-syncrobotic)">{row.token}</span>
      <span className={`font-mono text-sm ${row.widthMuted ? "text-[#9ca3af]" : "text-(--fc-anchor-grey)"}`}>{row.width}</span>
      <span className="text-sm text-(--fc-anchor-grey)">{row.columns}</span>
      <span className="text-sm text-(--fc-anchor-grey)">{row.gutter}</span>
    </div>
  );
}

function StackVisual() {
  return (
    <div className="flex h-24 w-full flex-col justify-center gap-2 rounded-lg p-3" style={{ background: "rgba(216,213,233,0.3)" }}>
      <div className="h-4 w-full rounded-xs" style={{ background: "#d8d5e9" }} />
      <div className="h-4 w-full rounded-xs" style={{ background: "#d8d5e9" }} />
      <div className="h-4 w-full rounded-xs" style={{ background: "#d8d5e9" }} />
    </div>
  );
}

function HorizontalVisual() {
  return (
    <div className="flex h-24 w-full gap-2 rounded-lg p-3" style={{ background: "rgba(216,213,233,0.3)" }}>
      <div className="h-full flex-1 rounded-xs" style={{ background: "var(--brand-syncrobotic)" }} />
      <div className="h-full flex-1 rounded-xs" style={{ background: "var(--brand-syncrobotic)" }} />
      <div className="h-full flex-1 rounded-xs" style={{ background: "var(--brand-syncrobotic)" }} />
    </div>
  );
}

function AdaptiveVisual() {
  return (
    <div className="relative h-24 w-full overflow-hidden rounded-lg" style={{ background: "rgba(216,213,233,0.3)" }}>
      <div className="absolute inset-y-0 left-0 w-8" style={{ background: "var(--brand-syncrobotic)" }} aria-hidden="true" />
      <div className="flex size-full items-center justify-center">
        <div className="h-12 w-[113px] rounded-xs" style={{ background: "#d8d5e9" }} />
      </div>
    </div>
  );
}

type ReflowCase = {
  key: string;
  title: string;
  description: string;
  visual: React.ReactNode;
};

const reflowCases: ReflowCase[] = [
  {
    key: "stack",
    title: "垂直堆疊",
    description: "在寬度 < 768px 時，所有網格元件預設為單欄流體佈局，確保內容的可讀性。",
    visual: <StackVisual />,
  },
  {
    key: "horizontal",
    title: "水平擴展",
    description: "當進入中大型螢幕時，利用 12 欄網格系統進行水平排列，最大化空間利用。",
    visual: <HorizontalVisual />,
  },
  {
    key: "adaptive",
    title: "導航欄適應性",
    description: "側邊欄在 MD 以下轉為抽屜模式 (Drawer)，在 LG 以上保持固定 (Static)。",
    visual: <AdaptiveVisual />,
  },
];

function ReflowCaseCard({ item }: { item: ReflowCase }) {
  return (
    <div
      className="flex flex-col gap-2 rounded-xl border bg-white p-6 shadow-[0px_1px_1px_0px_rgba(0,0,0,0.05)]"
      style={{ borderColor: "#e0e7ff" }}
    >
      {item.visual}
      <h4 className="pt-2 text-sm text-(--brand-syncrobotic)">{item.title}</h4>
      <p className="text-xs leading-[1.625] text-[#6b7280]">{item.description}</p>
    </div>
  );
}

const implementationCode = `:root {
  /* 斷點設定 (Breakpoints) */
  --bk-mobile: 767px;
  --bk-tablet: 768px;
  --bk-desktop: 1200px;
  --bk-wide: 1440px;

  /* 間距邏輯 (Spacing Logic) */
  --grid-gutter-mobile: 16px;
  --grid-gutter-tablet: 24px;
  --grid-gutter-desktop: 32px;
  --grid-gutter-wide: 40px;
}`;

function ImplementationGuide() {
  return (
    <div
      className="w-full overflow-hidden rounded-2xl border backdrop-blur-[6px]"
      style={{
        background: "rgba(42,39,63,0.95)",
        borderColor: "rgba(59,46,143,0.2)",
        boxShadow: "0px 20px 25px -5px rgba(0,0,0,0.1), 0px 8px 10px -6px rgba(0,0,0,0.1)",
      }}
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="flex items-start gap-1.5">
            <span className="size-3 rounded-full" style={{ background: "#ff5f56" }} />
            <span className="size-3 rounded-full" style={{ background: "#ffbd2e" }} />
            <span className="size-3 rounded-full" style={{ background: "#27c93f" }} />
          </div>
          <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#94a3b8] uppercase">Implementation Guide</span>
        </div>
        <div className="flex items-start gap-4">
          <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#c7bfff] uppercase">CSS Variables</span>
          <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#64748b] uppercase">Tailwind Config</span>
        </div>
      </div>
      <div className="overflow-x-auto p-8">
        <pre className="font-mono text-sm leading-[1.625] whitespace-pre text-[#c7bfff]">{implementationCode}</pre>
      </div>
      <div className="flex items-center justify-between border-t border-white/10 bg-white/5 px-6 py-3">
        <span className="font-sans text-[10px] font-medium text-[#64748b]">v2.4.0 • Easing Tokens</span>
        <div className="flex items-center gap-2">
          <CopyValue value={implementationCode} className="size-3 text-[#94a3b8]" label="Copy implementation guide code" />
          <span className="font-sans text-[11px] font-bold text-[#94a3b8]">Copy Code</span>
        </div>
      </div>
    </div>
  );
}

export default function FoundationsBreakpointsPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            FOUNDATIONS &gt; <span>Breakpoints</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Breakpoints</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            SyncAI 的佈局邏輯優先確保專業生產力環境的完整體驗，定義了四個核心空間閾值，規範介面如何從寬闊的專業視圖，優雅地轉化為緊湊的移動視圖。
          </p>
        </header>
      </Reveal>

      {/* Content Reflow Logic */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Content Reflow Logic 佈局邏輯" />
        <div className="rounded-tl-lg rounded-tr-lg rounded-br-lg px-8 py-12" style={{ background: "#ebeaf2" }}>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {reflowCases.map((item) => (
              <ReflowCaseCard key={item.key} item={item} />
            ))}
          </div>
        </div>
      </section>
      </Reveal>

      {/* Breakpoint Scale Table + Implementation Guide */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Breakpoint Scale Table 斷點規範表" />
        <div className="overflow-x-auto rounded-xl border bg-white" style={{ borderColor: "#e5e7eb" }}>
          <div className="min-w-[640px]">
            <div className={`grid ${tableGridCols} gap-x-4 border-b px-6 py-4`} style={{ background: "#f9fafb", borderColor: "#e5e7eb" }}>
              <span className="font-sans text-[10px] font-bold tracking-[2px] uppercase text-(--fc-eyebrow)">Token</span>
              <span className="font-sans text-[10px] font-bold tracking-[2px] uppercase text-(--fc-eyebrow)">Width</span>
              <span className="font-sans text-[10px] font-bold tracking-[2px] uppercase text-(--fc-eyebrow)">Columns</span>
              <span className="font-sans text-[10px] font-bold tracking-[2px] uppercase text-(--fc-eyebrow)">Gutter</span>
            </div>
            <div>
              {breakpointScale.map((row) => (
                <BreakpointRowView key={row.token} row={row} />
              ))}
            </div>
          </div>
        </div>

        <ImplementationGuide />
      </section>
      </Reveal>
    </div>
  );
}
