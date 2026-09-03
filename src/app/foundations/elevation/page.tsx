import { Box, Diamond, Layers } from "lucide-react";
import { CopyValue } from "@/components/foundations/copy-value";
import { Reveal } from "@/components/motion/reveal";

type ElevationRow = {
  category: string;
  categoryBg: string;
  categoryColor: string;
  level: string;
  token: string;
  ambient: string;
  ambientHex?: string;
  directional: string;
  directionalHex?: string;
  usage: string;
};

const elevationScale: ElevationRow[] = [
  {
    category: "SURFACE",
    categoryBg: "#e4e4e7",
    categoryColor: "#1a1c1c",
    level: "Elev-0",
    token: "--elevation-0",
    ambient: "none",
    directional: "none",
    usage: "頁面背景、側邊欄、靜態輸入框。",
  },
  {
    category: "RAISED",
    categoryBg: "rgba(59,46,143,0.1)",
    categoryColor: "#3b2e8f",
    level: "Elev-1",
    token: "--elevation-1",
    ambient: "0 2px 4px (4%)",
    ambientHex: "#1A1C1E",
    directional: "0 1px 2px (2%)",
    directionalHex: "#1A1C1E",
    usage: "資源卡片、可點擊按鈕、搜尋框。",
  },
  {
    category: "OVERLAY-SM",
    categoryBg: "rgba(59,46,143,0.2)",
    categoryColor: "#3b2e8f",
    level: "Elev-2",
    token: "--elevation-2",
    ambient: "0 4px 12px (6%)",
    ambientHex: "#1A1C1E",
    directional: "0 2px 4px (4%)",
    directionalHex: "#1A1C1E",
    usage: "下拉選單、氣泡提示 (Tooltips)。",
  },
  {
    category: "OVERLAY-LG",
    categoryBg: "rgba(59,46,143,0.8)",
    categoryColor: "#ffffff",
    level: "Elev-3",
    token: "--elevation-3",
    ambient: "0 12px 24px (10%)",
    ambientHex: "#1A1C1E",
    directional: "0 8px 16px (8%)",
    directionalHex: "#1A1C1E",
    usage: "系統對話框、側邊抽屜面板。",
  },
  {
    category: "STICKY",
    categoryBg: "#2f3131",
    categoryColor: "#f0f1f0",
    level: "Elev-Max",
    token: "--elevation-max",
    ambient: "0 24px 48px (15%)",
    ambientHex: "#1A1C1E",
    directional: "0 16px 32px (12%)",
    directionalHex: "#1A1C1E",
    usage: "全域通知、緊急警告彈窗。",
  },
];

const tableGridCols = "grid-cols-[104px_112px_140px_164px_164px_1fr]";

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
        {title}
      </h3>
    </div>
  );
}

function ElevationRowView({ row }: { row: ElevationRow }) {
  return (
    <div className={`grid ${tableGridCols} items-center gap-x-4 border-t border-[#f4f4f5] px-8 py-6 first:border-t-0`}>
      <span
        className="w-fit rounded-xs px-2 py-1 font-sans text-[10px] font-bold tracking-[-0.5px] uppercase"
        style={{ background: row.categoryBg, color: row.categoryColor }}
      >
        {row.category}
      </span>
      <span className="text-sm text-[#1a1c1c]">{row.level}</span>
      <div className="flex w-fit items-center gap-1.5 rounded-xs bg-[#f4f4f5] px-2 py-1">
        <span className="font-mono text-[11px] text-[#1a1c1c]">{row.token}</span>
        <CopyValue value={row.token} className="size-3 text-(--neutral-400)" />
      </div>
      <div className="flex flex-col gap-0.5 opacity-60">
        <span className="text-[11px] text-[#52525b]">{row.ambient}</span>
        {row.ambientHex ? <span className="text-[9px] text-[#52525b] opacity-60">HEX: {row.ambientHex}</span> : null}
      </div>
      <div className="flex flex-col gap-0.5 opacity-60">
        <span className="text-[11px] text-[#52525b]">{row.directional}</span>
        {row.directionalHex ? <span className="text-[9px] text-[#52525b] opacity-60">HEX: {row.directionalHex}</span> : null}
      </div>
      <span className="pr-4 text-sm leading-[1.4] text-[#474552]">{row.usage}</span>
    </div>
  );
}

export default function FoundationsElevationPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            FOUNDATIONS &gt; <span>Elevation</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Elevation</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            定義資訊階層的靈魂，介面是一個具備深度與物理邏輯的立體空間，透過模擬真實世界的光影交織，高度系統賦予了組件重量與距離，讓使用者能直觀地分辨資訊的優先權，確保在高密度資訊佈局下，介面依然保有精緻的空間通透感，並傳達出精準且具層次結構的系統語義。
          </p>
        </header>
      </Reveal>

      {/* Elevation Strategy */}
      <Reveal>
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-1">
          <h3 className="font-sans text-xl font-medium tracking-[-0.75px] text-(--brand-syncrobotic)">Elevation Strategy</h3>
          <p className="text-base leading-[1.625] text-(--fc-body)">
            將 UI 拆解為相互連動的功能層級，透過一致的投影擴散度與背景模糊材質，定義組件如何與底層畫布互動、如何升起以獲得焦點，以及如何覆蓋全域以處理緊急資訊，引導使用者行為的空間座標系，確保每一次的層次跳轉都符合直覺。
          </p>
          <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-3 lg:grid-cols-1">
            <div className="flex flex-col gap-2">
              <h4 className="font-sans text-sm font-bold tracking-[1.4px] uppercase text-(--fc-eyebrow)">01. Surface</h4>
              <p className="text-xs leading-[1.625] text-(--fc-body) opacity-70">
                此層級追求極致的扁平與簡約，不具備任何深度與投影，旨在為上層組件提供一個穩定、無干擾的承載平台。
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="font-sans text-sm font-bold tracking-[1.4px] uppercase text-(--fc-eyebrow)">02. Raised</h4>
              <p className="text-xs leading-[1.625] text-(--fc-body) opacity-70">
                此層級使用了雙層微弱投影，模擬出精密加工的倒角質感，讓卡片與按鈕看起來像是懸浮在畫布上方的實體物件，建立起一種引人入勝的觸覺暗示。
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="font-sans text-sm font-bold tracking-[1.4px] uppercase text-(--fc-eyebrow)">03. Overlay</h4>
              <p className="text-xs leading-[1.625] text-(--fc-body) opacity-70">
                是系統中最高的層級，用於臨時出現且需立即關注的導航、選單或對話框，具備極大範圍的擴散投影與高級感的背景模糊材質，確保關鍵訊息能從繁雜的背景中脫穎而出。
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center rounded-md p-6 lg:col-span-2" style={{ background: "#ebeaf2" }}>
          <div className="grid w-full grid-cols-3 gap-4">
            <div className="flex h-[182px] items-center justify-center rounded-xs border border-[rgba(201,196,212,0.3)] bg-white">
              <span className="font-sans text-[10px] font-bold tracking-[1px] text-(--neutral-400) uppercase">Surface</span>
            </div>
            <div
              className="flex h-[182px] items-center justify-center rounded-xs bg-white backdrop-blur-[5px]"
              style={{ boxShadow: "var(--shadow-e1)" }}
            >
              <span className="font-sans text-[10px] font-bold tracking-[1px] uppercase text-[#3b2e8f]">Raised</span>
            </div>
            <div
              className="flex h-[182px] items-center justify-center rounded-xs bg-white backdrop-blur-[12.5px]"
              style={{ boxShadow: "var(--shadow-e3)" }}
            >
              <span className="font-sans text-[10px] font-bold tracking-[1px] uppercase text-[#3b2e8f]">Overlay</span>
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Elevation Scale Table */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Elevation Scale Table 光學高度規範表" />
        <div className="overflow-x-auto rounded-3xl border bg-white" style={{ borderColor: "rgba(201,196,212,0.15)" }}>
          <div className="min-w-[880px]">
            <div className={`grid ${tableGridCols} gap-x-4 border-b px-8 py-5`} style={{ background: "#f3f4f3", borderColor: "rgba(228,228,231,0.5)" }}>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] uppercase text-(--neutral-400)">Category</span>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] uppercase text-(--neutral-400)">Level</span>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] uppercase text-(--neutral-400)">Token</span>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] uppercase text-(--neutral-400)">第一層：環境光 (Ambient)</span>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] uppercase text-(--neutral-400)">第二層：方向光 (Directional)</span>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] uppercase text-(--neutral-400)">Recommended Usage</span>
            </div>
            <div>
              {elevationScale.map((row) => (
                <ElevationRowView key={row.token} row={row} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Visual Depth Preview */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Visual Depth Preview 視覺深度預覽" />
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
          {/* Elev-1 Card */}
          <div className="flex flex-col gap-6">
            <div
              className="relative flex h-64 items-center justify-center rounded-md border border-[rgba(0,0,0,0.05)] bg-white"
              style={{ boxShadow: "var(--shadow-e1), inset 0px 0.5px 0px 0px rgba(255,255,255,0.8)" }}
            >
              <div className="flex flex-col items-center gap-1">
                <Box className="size-7.5 text-(--neutral-400)" aria-hidden="true" />
                <span className="pt-1 text-center font-sans text-[10px] font-black tracking-[1px] text-(--neutral-400) uppercase">
                  Elev-1: 漂浮
                </span>
                <span className="rounded-xl bg-[#f4f4f5] px-2 py-0.5 text-center text-[9px] font-bold text-[#71717a]">
                  Category: Raised
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <h4 className="text-lg font-bold text-(--brand-syncrobotic)">資源卡片與按鈕</h4>
              <p className="text-sm leading-[1.625] text-(--fc-body)">
                建立基礎的可操作感，當元件與背景顏色接近時，透過微弱的陰影邊界引導使用者識別互動區域，維持介面的輕盈與簡潔。
              </p>
            </div>
          </div>

          {/* Elev-2 Card */}
          <div className="flex flex-col gap-6">
            <div
              className="flex h-64 items-center justify-center rounded-md border backdrop-blur-[5px]"
              style={{ background: "rgba(255,255,255,0.7)", borderColor: "rgba(59,46,143,0.05)", boxShadow: "var(--shadow-e2)" }}
            >
              <div className="flex flex-col items-center gap-1">
                <Layers className="size-7.5" style={{ color: "rgba(59,46,143,0.6)" }} aria-hidden="true" />
                <span className="pt-1 text-center font-sans text-[10px] font-black tracking-[1px] uppercase" style={{ color: "rgba(59,46,143,0.6)" }}>
                  Elev-2: 懸浮
                </span>
                <span
                  className="rounded-xl px-2 py-0.5 text-center text-[9px] font-bold"
                  style={{ background: "rgba(59,46,143,0.05)", color: "rgba(59,46,143,0.6)" }}
                >
                  Category: Overlay-SM
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <h4 className="text-lg font-bold text-(--brand-syncrobotic)">上下文選單</h4>
              <p className="text-sm leading-[1.625] text-(--fc-body)">
                用於臨時出現的輔助操作，較大的陰影範圍暗示選單已脫離畫布平面，在視覺上與底層內容產生明確位階，確保操作流暢且不干擾主線任務。
              </p>
            </div>
          </div>

          {/* Elev-Max Card */}
          <div className="flex flex-col gap-6">
            <div
              className="relative flex h-64 items-center justify-center overflow-hidden rounded-md bg-white"
              style={{ boxShadow: "var(--shadow-emax)" }}
            >
              <div
                className="absolute inset-0"
                style={{ backgroundImage: "linear-gradient(138deg, rgba(59,46,143,0.1) 0%, rgba(59,46,143,0) 100%)" }}
                aria-hidden="true"
              />
              <div className="relative flex flex-col items-center gap-1">
                <Diamond className="size-7.5 text-[#3b2e8f]" aria-hidden="true" />
                <span className="pt-1 text-center font-sans text-[10px] font-black tracking-[1px] uppercase text-[#3b2e8f]">
                  Elev-Max: 覆蓋
                </span>
                <span className="rounded-xl bg-[#3b2e8f] px-2 py-0.5 text-center text-[9px] font-bold text-white">
                  Category: Sticky
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <h4 className="text-lg font-bold text-(--brand-syncrobotic)">優先覆蓋層</h4>
              <p className="text-sm leading-[1.625] text-(--fc-body)">
                用於全域通知或緊急警告，極大的高度落差象徵「絕對優先級」，強迫使用者暫停當前動作並專注處理當前訊息，是系統中層級最高的視覺警告。
              </p>
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
