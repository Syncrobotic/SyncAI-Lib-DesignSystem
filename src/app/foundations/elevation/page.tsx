import { Box, Diamond, Layers } from "lucide-react";
import { CopyValue } from "@/components/foundations/copy-value";
import { tableCardClass, tableCardStyle, tableHeadCell, tableHeadClass, tableHeadStyle, tableRowClass } from "@/components/foundations/table-chrome";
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
  /** 深色模式這一階站的表面 —— 那邊的高度不是靠陰影，是靠面的亮度。 */
  surface: string;
  surfaceToken: string;
  usage: string;
};

const elevationScale: ElevationRow[] = [
  {
    category: "Surface",
    categoryBg: "var(--fc-chip-bg)",
    categoryColor: "var(--fc-heading-strong)",
    level: "Elev-0",
    token: "--elevation-0",
    surface: "#0B0B14",
    surfaceToken: "--fc-elev-0",
    ambient: "none",
    directional: "none",
    usage: "頁面背景、側邊欄、靜態輸入框。",
  },
  {
    category: "Raised",
    categoryBg: "color-mix(in srgb, var(--fc-eyebrow) 10%, transparent)",
    categoryColor: "var(--fc-plate-label)",
    level: "Elev-1",
    token: "--elevation-1",
    surface: "#161626",
    surfaceToken: "--fc-elev-1",
    ambient: "0 2px 4px (4%)",
    ambientHex: "var(--fc-heading-strong)",
    directional: "0 1px 2px (2%)",
    directionalHex: "var(--fc-heading-strong)",
    usage: "資源卡片、可點擊按鈕、搜尋框。",
  },
  {
    category: "Overlay-SM",
    categoryBg: "color-mix(in srgb, var(--fc-eyebrow) 20%, transparent)",
    categoryColor: "var(--fc-plate-label)",
    level: "Elev-2",
    token: "--elevation-2",
    surface: "#1E1D2D",
    surfaceToken: "--fc-elev-2",
    ambient: "0 4px 12px (6%)",
    ambientHex: "var(--fc-heading-strong)",
    directional: "0 2px 4px (4%)",
    directionalHex: "var(--fc-heading-strong)",
    usage: "下拉選單、氣泡提示 (Tooltips)。",
  },
  {
    category: "Overlay-LG",
    categoryBg: "color-mix(in srgb, var(--fc-eyebrow) 90%, transparent)",
    categoryColor: "var(--fc-eyebrow-on)",
    level: "Elev-3",
    token: "--elevation-3",
    surface: "#272534",
    surfaceToken: "--fc-elev-3",
    ambient: "0 12px 24px (10%)",
    ambientHex: "var(--fc-heading-strong)",
    directional: "0 8px 16px (8%)",
    directionalHex: "var(--fc-heading-strong)",
    usage: "系統對話框、側邊抽屜面板。",
  },
  {
    category: "Sticky",
    categoryBg: "var(--neutral-700)",
    categoryColor: "var(--neutral-100)",
    level: "Elev-Max",
    token: "--elevation-max",
    surface: "#3D3B4D",
    surfaceToken: "--fc-elev-max",
    ambient: "0 24px 48px (15%)",
    ambientHex: "var(--fc-heading-strong)",
    directional: "0 16px 32px (12%)",
    directionalHex: "var(--fc-heading-strong)",
    usage: "全域通知、緊急警告彈窗。",
  },
];

const tableGridCols = "grid-cols-[104px_112px_176px_164px_164px_1fr]";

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
    <div className={`grid ${tableGridCols} gap-x-4 ${tableRowClass} py-6`}>
      <span
        className="w-fit rounded-xs px-2 py-1 font-sans text-[10px] font-bold tracking-[-0.5px]"
        style={{ background: row.categoryBg, color: row.categoryColor }}
      >
        {row.category}
      </span>
      <span className="text-sm text-[var(--fc-heading-strong)]">{row.level}</span>
      {/* Token 與它在深色下站的那個面併成一欄：多開一欄會把表格推到要橫向捲動，
          而這兩件事講的本來就是同一階 —— 亮色靠陰影、深色靠面的亮度。 */}
      <div className="flex flex-col items-start gap-1.5">
        <div className="flex w-fit items-center gap-1.5 rounded-xs bg-[var(--fc-chip-bg)] px-2 py-1">
          <span className="font-mono text-[12px] text-[var(--fc-heading-strong)]">{row.token}</span>
          <CopyValue value={row.token} className="size-3 text-(--neutral-400)" />
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="size-3.5 shrink-0 rounded-xs border border-(--fc-hairline)"
            style={{ background: `var(${row.surfaceToken})` }}
            aria-hidden="true"
          />
          <span className="font-mono text-[10px] text-(--text-secondary)">深色 {row.surface}</span>
        </div>
      </div>
      <div className="flex flex-col gap-0.5 opacity-60">
        <span className="text-[12px] text-(--text-secondary)">{row.ambient}</span>
        {row.ambientHex ? <span className="text-[10px] text-(--text-secondary) opacity-60">HEX: {row.ambientHex}</span> : null}
      </div>
      <div className="flex flex-col gap-0.5 opacity-60">
        <span className="text-[12px] text-(--text-secondary)">{row.directional}</span>
        {row.directionalHex ? <span className="text-[10px] text-(--text-secondary) opacity-60">HEX: {row.directionalHex}</span> : null}
      </div>
      <span className="pr-4 text-sm leading-[1.4] text-[var(--fc-body)]">{row.usage}</span>
    </div>
  );
}

export default function FoundationsElevationPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Elevation</h1>
          <p className="text-lg leading-[1.6] text-(--fc-body)">
            定義資訊階層的靈魂，介面是一個具備深度與物理邏輯的立體空間，透過模擬真實世界的光影交織，高度系統賦予了組件重量與距離，讓使用者能直觀地分辨資訊的優先權，確保在高密度資訊佈局下，介面依然保有精緻的空間通透感，並傳達出精準且具層次結構的系統語義。
          </p>
        </header>
      </Reveal>

      {/* Elevation Strategy */}
      <Reveal>
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-1">
          <h3 className="font-sans text-xl font-medium tracking-[-0.75px] text-(--fc-brand-ink)">Elevation Strategy</h3>
          <p className="text-base leading-[1.625] text-(--fc-body)">
            將 UI 拆解為相互連動的功能層級，透過一致的投影擴散度與背景模糊材質，定義組件如何與底層畫布互動、如何升起以獲得焦點，以及如何覆蓋全域以處理緊急資訊，引導使用者行為的空間座標系，確保每一次的層次跳轉都符合直覺。
          </p>
          {/* 這一段是深色模式才需要講的規則：同一個階梯，兩種表達方式。 */}
          <p className="text-base leading-[1.625] text-(--fc-body)">
            深色模式不使用同一組陰影。上表的投影是 4%～15% 的黑墨，壓在近黑的頁面上等於不存在，因此深色下的高度改由
            <span className="font-bold text-(--fc-heading-strong)">表面亮度</span>
            表達：越高的層級，面越淺。每一階對應的表面值列在規範表的 Token 欄位下方。
          </p>
          <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-3 lg:grid-cols-1">
            <div className="flex flex-col gap-2">
              <h4 className="font-sans text-sm font-bold tracking-[1.4px] text-(--fc-eyebrow)">01. Surface</h4>
              <p className="text-xs leading-[1.625] text-(--fc-body) opacity-70">
                此層級追求極致的扁平與簡約，不具備任何深度與投影，旨在為上層組件提供一個穩定、無干擾的承載平台。
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="font-sans text-sm font-bold tracking-[1.4px] text-(--fc-eyebrow)">02. Raised</h4>
              <p className="text-xs leading-[1.625] text-(--fc-body) opacity-70">
                此層級使用了雙層微弱投影，模擬出精密加工的倒角質感，讓卡片與按鈕看起來像是懸浮在畫布上方的實體物件，建立起一種引人入勝的觸覺暗示。
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="font-sans text-sm font-bold tracking-[1.4px] text-(--fc-eyebrow)">03. Overlay</h4>
              <p className="text-xs leading-[1.625] text-(--fc-body) opacity-70">
                是系統中最高的層級，用於臨時出現且需立即關注的導航、選單或對話框，具備極大範圍的擴散投影與高級感的背景模糊材質，確保關鍵訊息能從繁雜的背景中脫穎而出。
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center rounded-md p-6 lg:col-span-2" style={{ background: "var(--fc-stage)" }}>
          <div className="grid w-full grid-cols-3 gap-4">
            <div className="flex h-[182px] items-center justify-center rounded-xs border border-(--fc-hairline) bg-(--fc-elev-0)">
              <span className="font-sans text-[10px] font-bold tracking-[1px] text-(--fc-body)">Surface</span>
            </div>
            <div
              className="flex h-[182px] items-center justify-center rounded-xs bg-(--fc-elev-1) backdrop-blur-[5px]"
              style={{ boxShadow: "var(--shadow-e1)" }}
            >
              <span className="font-sans text-[10px] font-bold tracking-[1px] text-[var(--fc-eyebrow)]">Raised</span>
            </div>
            <div
              className="flex h-[182px] items-center justify-center rounded-xs bg-(--fc-elev-3) backdrop-blur-[12.5px]"
              style={{ boxShadow: "var(--shadow-e3)" }}
            >
              <span className="font-sans text-[10px] font-bold tracking-[1px] text-[var(--fc-eyebrow)]">Overlay</span>
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Elevation Scale Table */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Elevation Scale Table 光學高度規範表" />
        <div className={tableCardClass} style={tableCardStyle}>
          <div className="min-w-[920px]">
            <div className={`grid ${tableGridCols} gap-x-4 ${tableHeadClass}`} style={tableHeadStyle}>
              <span className={tableHeadCell}>Category</span>
              <span className={tableHeadCell}>Level</span>
              <span className={tableHeadCell}>Token / 深色表面</span>
              <span className={tableHeadCell}>第一層：環境光 (Ambient)</span>
              <span className={tableHeadCell}>第二層：方向光 (Directional)</span>
              <span className={tableHeadCell}>Recommended Usage</span>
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
              className="relative flex h-64 items-center justify-center rounded-md border border-(--fc-hairline) bg-(--fc-elev-1)"
              style={{ boxShadow: "var(--shadow-e1), inset 0px 0.5px 0px 0px rgba(255,255,255,0.8)" }}
            >
              <div className="flex flex-col items-center gap-1">
                <Box className="size-7.5 text-(--fc-body)" aria-hidden="true" />
                <span className="pt-1 text-center font-sans text-[10px] font-black tracking-[1px] text-(--fc-body)">
                  Elev-1: 漂浮
                </span>
                <span className="rounded-md bg-[var(--fc-chip-bg)] px-2 py-0.5 text-center text-[10px] font-bold text-(--text-secondary)">
                  Category: Raised
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <h4 className="text-lg font-bold text-(--fc-brand-ink)">資源卡片與按鈕</h4>
              <p className="text-sm leading-[1.625] text-(--fc-body)">
                建立基礎的可操作感，當元件與背景顏色接近時，透過微弱的陰影邊界引導使用者識別互動區域，維持介面的輕盈與簡潔。
              </p>
            </div>
          </div>

          {/* Elev-2 Card */}
          <div className="flex flex-col gap-6">
            <div
              className="flex h-64 items-center justify-center rounded-md border border-(--fc-hairline) backdrop-blur-[5px]"
              style={{ background: "var(--fc-elev-2)", boxShadow: "var(--shadow-e2)" }}
            >
              <div className="flex flex-col items-center gap-1">
                <Layers className="size-7.5 text-(--fc-eyebrow)" aria-hidden="true" />
                <span className="pt-1 text-center font-sans text-[10px] font-black tracking-[1px] text-(--fc-eyebrow)">
                  Elev-2: 懸浮
                </span>
                <span
                  className="rounded-md px-2 py-0.5 text-center text-[10px] font-bold"
                  style={{ background: "rgba(59,46,143,0.05)", color: "var(--fc-eyebrow)" }}
                >
                  Category: Overlay-SM
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <h4 className="text-lg font-bold text-(--fc-brand-ink)">上下文選單</h4>
              <p className="text-sm leading-[1.625] text-(--fc-body)">
                用於臨時出現的輔助操作，較大的陰影範圍暗示選單已脫離畫布平面，在視覺上與底層內容產生明確位階，確保操作流暢且不干擾主線任務。
              </p>
            </div>
          </div>

          {/* Elev-Max Card */}
          <div className="flex flex-col gap-6">
            <div
              className="relative flex h-64 items-center justify-center overflow-hidden rounded-md border border-(--fc-hairline) bg-(--fc-elev-max)"
              style={{ boxShadow: "var(--shadow-emax)" }}
            >
              <div
                className="absolute inset-0"
                style={{ backgroundImage: "linear-gradient(138deg, rgba(59,46,143,0.1) 0%, rgba(59,46,143,0) 100%)" }}
                aria-hidden="true"
              />
              <div className="relative flex flex-col items-center gap-1">
                <Diamond className="size-7.5 text-(--fc-plate-label)" aria-hidden="true" />
                <span className="pt-1 text-center font-sans text-[10px] font-black tracking-[1px] text-(--fc-plate-label)">
                  Elev-Max: 覆蓋
                </span>
                <span className="rounded-md bg-[var(--fc-eyebrow)] px-2 py-0.5 text-center text-[10px] font-bold text-[var(--fc-eyebrow-on)]">
                  Category: Sticky
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <h4 className="text-lg font-bold text-(--fc-brand-ink)">優先覆蓋層</h4>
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
