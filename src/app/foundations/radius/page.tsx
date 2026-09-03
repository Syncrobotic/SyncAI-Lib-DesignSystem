import { CheckCircle2, CircleX, Search } from "lucide-react";
import { CopyValue } from "@/components/foundations/copy-value";
import { Reveal } from "@/components/motion/reveal";

type RadiusRow = {
  scale: string;
  value: string;
  token: string;
  radius: string;
  usage: string;
};

const radiusScale: RadiusRow[] = [
  {
    scale: "None",
    value: "0px",
    token: "--radius-none",
    radius: "0px",
    usage: "直角對齊、背景全寬區塊、需要工業感的特殊元件。",
  },
  {
    scale: "XS",
    value: "4px",
    token: "--radius-xs",
    radius: "4px",
    usage: "微型元件：小圖示背景。",
  },
  {
    scale: "SM",
    value: "8px",
    token: "--radius-sm",
    radius: "var(--radius-sm)",
    usage: "基礎組件：輸入框 (Inputs)、複選框 (Checkbox)、按鈕 (Buttons)、下拉選單。",
  },
  {
    scale: "MD",
    value: "12px",
    token: "--radius-md",
    radius: "var(--radius-md)",
    usage: "中型組件：懸浮提示 (Tooltips)、小卡片、區塊組合。",
  },
  {
    scale: "LG",
    value: "24px",
    token: "--radius-lg",
    radius: "var(--radius-lg)",
    usage: "大型容器：主面板卡片、對話框 (Modals)、抽屜導航。",
  },
  {
    scale: "Full",
    value: "9999px",
    token: "--radius-full",
    radius: "var(--radius-full)",
    usage: "特殊樣式：膠囊標籤 (Pill Tags)、圓形頭像、狀態指示燈。",
  },
];

const tableGridCols = "grid-cols-[64px_72px_136px_88px_1fr]";

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
        {title}
      </h3>
    </div>
  );
}

function RadiusRowView({ row }: { row: RadiusRow }) {
  return (
    <div className={`grid ${tableGridCols} items-center gap-x-4 border-t border-[rgba(201,196,212,0.1)] px-8 py-4 first:border-t-0`}>
      <span className="text-sm font-bold text-(--fc-heading-strong)">{row.scale}</span>
      <span className="font-sans text-sm text-[#474552]">{row.value}</span>
      <div className="flex w-fit items-center gap-1.5 rounded-xs border border-[rgba(201,196,212,0.2)] bg-[#edeeed] px-2 py-1">
        <span className="font-mono text-[10px] text-(--fc-heading-strong)">{row.token}</span>
        <CopyValue value={row.token} className="size-3 text-(--neutral-400)" />
      </div>
      <div
        className="size-10 shrink-0"
        style={{
          background: "rgba(83,71,168,0.15)",
          border: "1px solid rgba(83,71,168,0.45)",
          borderRadius: row.radius,
        }}
        aria-hidden="true"
      />
      <span className="pr-4 text-sm leading-[1.4] text-[#474552]">{row.usage}</span>
    </div>
  );
}

export default function FoundationsRadiusPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            FOUNDATIONS &gt; <span>Radius</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Radius</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            在 SyncAI 的系統中，圓角是視覺風格的點綴，透過標準化的圓角變數，在編輯佈局中精確傳達空間深度、元素關聯性以及組件的預期功能。
          </p>
        </header>
      </Reveal>

      {/* Radius Scale Table */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Radius Scale Table 幾何圓角規範表" />
        <div className="overflow-x-auto rounded-3xl border bg-white" style={{ borderColor: "rgba(201,196,212,0.15)" }}>
          <div className="min-w-190">
            <div className={`grid ${tableGridCols} gap-x-4 border-b px-8 py-5`} style={{ background: "#f3f4f3", borderColor: "rgba(201,196,212,0.2)" }}>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#787583" }}>
                Scale
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#787583" }}>
                Value
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#787583" }}>
                Token
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#787583" }}>
                Preview
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#787583" }}>
                Recommended Usage
              </span>
            </div>
            <div>
              {radiusScale.map((row) => (
                <RadiusRowView key={row.token} row={row} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Application Principles */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Application Principles 應用原則" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Do */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-5" style={{ color: "var(--semantic-success)" }} aria-hidden="true" />
              <span className="font-sans text-sm font-bold uppercase tracking-[1.4px]" style={{ color: "var(--semantic-success)" }}>
                建議做法
              </span>
            </div>
            <div className="flex flex-col gap-6 rounded-3xl bg-white p-8">
              <div className="flex flex-col gap-2">
                <h4 className="text-base font-bold" style={{ color: "var(--brand-syncrobotic)" }}>
                  維持同心圓邏輯
                </h4>
                <p className="text-sm leading-[1.4] text-[#474552]">
                  當組件發生層疊時，請確保外層圓角大於內層圓角，這樣可以產生平行的視覺曲線，維持內外邊距的一致性與和諧。
                </p>
                <div className="mt-2 flex items-center justify-center rounded-md p-6" style={{ background: "#f3f4f3" }}>
                  <div
                    className="flex h-16 w-24 flex-col items-start justify-center p-2"
                    style={{ background: "rgba(59,46,143,0.1)", borderRadius: "8px" }}
                  >
                    <div className="h-full w-full" style={{ background: "#3b2e8f", borderRadius: "4px" }} />
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <h4 className="text-base font-bold" style={{ color: "var(--brand-syncrobotic)" }}>
                  遵循圓角規格
                </h4>
                <p className="text-sm leading-[1.4] text-[#474552]">
                  所有的圓角數值請嚴格遵守圓角規格表（Radius Scale Table），確保不同組件在水平與垂直方向上的視覺對齊，並維持系統整體的節奏感。
                </p>
              </div>
            </div>
          </div>

          {/* Don't */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <CircleX className="size-5" style={{ color: "var(--semantic-error)" }} aria-hidden="true" />
              <span className="font-sans text-sm font-bold uppercase tracking-[1.4px]" style={{ color: "var(--semantic-error)" }}>
                避諱做法
              </span>
            </div>
            <div className="flex flex-col gap-6 rounded-3xl bg-white p-8">
              <div className="flex flex-col gap-2">
                <h4 className="text-base font-bold" style={{ color: "var(--brand-syncrobotic)" }}>
                  不一致的層疊設定
                </h4>
                <p className="text-sm leading-[1.4] text-[#474552]">
                  避免在父元素（外框）與子元素（內框）使用完全相同的圓角數值，這會導致邊角出現視覺落差，破壞幾何的對稱感。
                </p>
                <div className="mt-2 flex items-center justify-center rounded-md p-6" style={{ background: "#f3f4f3" }}>
                  <div
                    className="flex h-16 w-24 flex-col items-start justify-center p-2"
                    style={{ background: "rgba(59,46,143,0.1)", borderRadius: "8px" }}
                  >
                    <div className="h-full w-full" style={{ background: "#3b2e8f", borderRadius: "8px" }} />
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <h4 className="text-base font-bold" style={{ color: "var(--brand-syncrobotic)" }}>
                  極端風格混用
                </h4>
                <p className="text-sm leading-[1.4] text-[#474552]">
                  請勿在同一個版面或組件中，同時併用極度銳利 (0px) 與 極度圓潤 (999px) 的元素，強烈的風格衝突會破壞介面的系統化美感，導致視覺上的混亂。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Real-World Application */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Real-World Application 實際應用場景" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Search Component */}
          <div className="flex flex-col justify-center gap-6 rounded-md px-8 py-16" style={{ background: "#ebeaf2" }}>
            <span className="text-center font-sans text-sm tracking-[1.6px] uppercase text-(--neutral-400)">Search Component</span>
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-(--neutral-300)" aria-hidden="true" />
              <div
                className="w-full bg-white py-4.5 pl-12 pr-4 text-base text-(--neutral-300) shadow-sm"
                style={{ borderRadius: "var(--radius-sm)" }}
              >
                Search tokens...
              </div>
            </div>
            <p className="text-center text-[10px] leading-[1.6] text-[#474552]">
              搜尋框圓角採用 Radius-SM，維持系統的視覺連貫性與操作精確感。
            </p>
          </div>

          {/* System Dialog */}
          <div className="flex flex-col items-center justify-center gap-6 rounded-md p-8 lg:col-span-2" style={{ background: "#ebeaf2" }}>
            <span className="font-sans text-sm tracking-[1.6px] uppercase text-(--neutral-400)">System Dialog</span>
            <div
              className="flex w-full max-w-md flex-col gap-2 bg-white p-8"
              style={{ borderRadius: "var(--radius-lg)", boxShadow: "0px 40px 30px rgba(83,71,168,0.08)" }}
            >
              <h3 className="text-base font-bold text-(--fc-heading-strong)">Confirm Updates?</h3>
              <p className="text-sm leading-[1.4] text-[#474552]">
                Changing the primary radius token will affect 452 components across the entire system.
              </p>
              <div className="flex items-center justify-center gap-4 pt-4">
                <button
                  type="button"
                  className="w-full border py-3 text-sm font-bold text-(--fc-heading-strong)"
                  style={{ borderColor: "rgba(201,196,212,0.2)", borderRadius: "4px" }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="w-full py-3 text-sm font-bold text-white"
                  style={{ background: "var(--brand-syncrobotic)", borderRadius: "var(--radius-xs, 4px)" }}
                >
                  Publish Changes
                </button>
              </div>
            </div>
            <p className="max-w-md text-center text-[10px] leading-[1.6] text-[#474552]">
              外層較大的 Radius-LG 賦予容器一種浮動的「紙張層疊感」，內部按鈕則使用 Radius-SM，導引用戶專注於明確的下一步操作，強化「容器」與「工具」之間的結構邏輯。
            </p>
          </div>

          {/* Status Tags */}
          <div className="flex flex-col items-center justify-center gap-6 rounded-md px-8 py-16" style={{ background: "#ebeaf2" }}>
            <span className="font-sans text-sm tracking-[1.6px] uppercase text-(--neutral-400)">Status Tags</span>
            <div className="relative h-14 w-full max-w-53.5">
              <span
                className="absolute left-0 top-0 px-4 py-1 text-xs font-bold text-white"
                style={{ background: "var(--brand-syncrobotic)", borderRadius: "var(--radius-full)" }}
              >
                Active
              </span>
              <span
                className="absolute left-19.5 top-0 px-4 py-1 text-xs font-bold"
                style={{ background: "rgba(83,71,168,0.05)", color: "var(--brand-syncrobotic)", borderRadius: "var(--radius-full)" }}
              >
                Review
              </span>
              <span
                className="absolute left-0 top-8 px-4 py-1 text-xs font-bold text-white"
                style={{ background: "rgba(255,255,255,0.1)", borderRadius: "var(--radius-full)" }}
              >
                Deprecated
              </span>
            </div>
            <p className="text-center text-[10px] leading-[1.6] text-[#474552]">
              標籤採用 Radius-Full 這種視覺特徵能讓狀態資訊（如：運作中、待審核）從背景結構中跳脫出來，達成直覺化的視覺分類與識別。
            </p>
          </div>

          {/* Resource Card */}
          <div className="flex flex-col justify-center lg:col-span-2">
            <div className="flex h-full flex-col overflow-hidden bg-white" style={{ borderRadius: "var(--radius-lg)" }}>
              <div
                className="h-40 w-full shrink-0"
                style={{
                  background:
                    "linear-gradient(135deg, #cbd5e1 0%, #94a3b8 35%, #5347a8 70%, #2d2463 100%)",
                }}
                aria-hidden="true"
              />
              <div className="flex flex-col gap-2 p-6">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-sm font-bold tracking-[1.6px] uppercase" style={{ color: "var(--fc-eyebrow)" }}>
                    Resource 01
                  </span>
                  <span className="text-xs text-[#474552]">Nov 2024</span>
                </div>
                <h3 className="text-lg font-bold text-(--fc-heading-strong)">Resource Card</h3>
                <p className="text-sm leading-[1.4] text-[#474552]">
                  作為標準的內容承載容器，Radius-LG 定義了內容區塊的邊界，使多張卡片並列時依然能維持清晰的閱讀節奏，並為介面注入溫潤且專業的視覺質感。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
