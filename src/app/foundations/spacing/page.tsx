import { CheckCircle2, CircleX } from "lucide-react";
import { CopyValue } from "@/components/foundations/copy-value";
import { Reveal } from "@/components/motion/reveal";

type SpacingRow = {
  scale: number;
  rem: string;
  token: string;
  cssVar: string;
  usage: string;
};

const spacingScale: SpacingRow[] = [
  {
    scale: 4,
    rem: "0.25rem",
    token: "--space-XS",
    cssVar: "var(--space-xs)",
    usage: "用於圖示與文字間的極小間距、極高密度組件的微調。",
  },
  {
    scale: 8,
    rem: "0.5rem",
    token: "--space-S",
    cssVar: "var(--space-s)",
    usage: "輸入框內距、小標籤內距、組件內部小型間距。",
  },
  {
    scale: 16,
    rem: "1.0rem",
    token: "--space-M",
    cssVar: "var(--space-m)",
    usage: "通用組件間距、按鈕間距、卡片與卡片之間的水平/垂直距離、主選單圖示與文字間距。",
  },
  {
    scale: 24,
    rem: "1.5rem",
    token: "--space-L",
    cssVar: "var(--space-l)",
    usage: "中型模組內部的資訊分組、卡片內部邊距 (Padding)、主選單大分類間距。",
  },
  {
    scale: 32,
    rem: "2.0rem",
    token: "--space-XL",
    cssVar: "var(--space-xl)",
    usage: "大型區塊或獨立模組間的分隔、頁面兩側的基礎邊距 (Margins)。",
  },
  {
    scale: 64,
    rem: "4.0rem",
    token: "--space-2XL",
    cssVar: "var(--space-2xl)",
    usage: "大型功能區塊的垂直分隔、寬螢幕佈局下的外圍邊距。",
  },
  {
    scale: 128,
    rem: "8.0rem",
    token: "--space-3XL",
    cssVar: "var(--space-3xl)",
    usage: "特殊頁面（如首頁或 Landing Page）之大型段落間的留白。",
  },
];

const tableGridCols = "grid-cols-[48px_72px_112px_1fr_160px]";

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
        {title}
      </h3>
    </div>
  );
}

function SpacingRowView({ row }: { row: SpacingRow }) {
  return (
    <div className={`grid ${tableGridCols} items-center gap-x-4 border-t border-[rgba(237,238,237,0.5)] px-8 py-4 first:border-t-0`}>
      <span className="text-sm font-medium text-(--fc-heading-strong)">{row.scale}</span>
      <span className="font-sans text-sm text-[#5e5a81]">{row.rem}</span>
      <div className="flex w-fit items-center gap-1.5 rounded-xs bg-(--neutral-100) px-2 py-1">
        <span className="font-sans text-xs text-(--fc-heading-strong)">{row.token}</span>
        <CopyValue value={row.cssVar} className="size-3 text-(--neutral-400)" />
      </div>
      <span className="pr-4 text-sm leading-[1.4] text-[#474552]">{row.usage}</span>
      <div className="flex items-center justify-end">
        <div
          className="h-4 rounded-xs"
          style={{ width: row.cssVar, background: "linear-gradient(135deg, #3b2e8f 0%, #5347a8 100%)" }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export default function FoundationsSpacingPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            FOUNDATIONS &gt; <span>Spacing</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Spacing</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            SyncAI 的間距邏輯建立於嚴謹的 8px 基礎網格 (Base Grid) 之上，確保生態系中的每個元素皆具備數學般的精確度，為了因應高密度的工業介面需求，系統同時納入
            4px 作為最小增量單位（微網格），用以處理極細微的組件對齊，透過 4px 與 8px
            的倍數組合，在技術性的資訊密度與視覺上的閱讀清晰之間取得了高度平衡，建構出和諧且一致的視覺節奏。
          </p>
        </header>
      </Reveal>

      {/* Linear Spacing Scale */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Linear Spacing Scale 線性間距規範表" />
        <div
          className="overflow-x-auto rounded-3xl border shadow-[0px_4px_20px_0px_rgba(0,0,0,0.03)] backdrop-blur-[10px]"
          style={{ background: "rgba(255,255,255,0.7)", borderColor: "var(--fc-glass-border)" }}
        >
          <div className="min-w-[720px]">
            <div className={`grid ${tableGridCols} gap-x-4 px-8 py-4`} style={{ background: "#f3f4f3" }}>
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
                Recommended Usage
              </span>
              <span className="text-right font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#787583" }}>
                Representation
              </span>
            </div>
            <div>
              {spacingScale.map((row) => (
                <SpacingRowView key={row.token} row={row} />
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
            <div className="flex flex-col gap-2 rounded-3xl bg-white p-8">
              <h4 className="text-base font-bold text-(--fc-heading-strong)">使用 8 的倍數</h4>
              <p className="pb-4 text-sm leading-[1.4] text-[#474552]">
                在定義大型功能區塊時，請保留充足的邊距（Padding），讓各個主要章節擁有明確的分界，確保視覺動線清晰不擁擠，所有的間距都必須統一符合
                8px 網格邏輯，確保畫面上所有的空間跳轉都有跡可循。
              </p>
              <div className="flex flex-col gap-4">
                <div
                  className="flex h-12 items-center justify-center rounded-xs border-2 border-dashed p-0.5"
                  style={{
                    background: "color-mix(in srgb, var(--brand-syncrobotic) 10%, transparent)",
                    borderColor: "color-mix(in srgb, var(--brand-syncrobotic) 20%, transparent)",
                  }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--brand-syncrobotic)" }}>
                    64px padding
                  </span>
                </div>
                <div className="h-24 rounded-xs" style={{ background: "#f3f4f3" }} />
                <div
                  className="flex h-12 items-center justify-center rounded-xs border-2 border-dashed p-0.5"
                  style={{
                    background: "color-mix(in srgb, var(--brand-syncrobotic) 10%, transparent)",
                    borderColor: "color-mix(in srgb, var(--brand-syncrobotic) 20%, transparent)",
                  }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--brand-syncrobotic)" }}>
                    32px margin-top
                  </span>
                </div>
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
            <div className="flex flex-col gap-2 rounded-3xl bg-white p-8">
              <h4 className="text-base font-bold text-(--fc-heading-strong)">避免使用任意值</h4>
              <p className="pb-4 text-sm leading-[1.4] text-[#474552]">
                禁止隨意輸入數值（例如 7, 13, 22）。所有的間距必須從定義好的間距階層表（Spacing Scale）中挑選，不可自創數值，維持整齊的比例是展現專業的關鍵。
              </p>
              <div className="flex flex-col gap-4">
                <div
                  className="flex h-12 items-center justify-center rounded-xs border-2 border-dashed p-0.5"
                  style={{
                    background: "color-mix(in srgb, var(--semantic-error) 8%, transparent)",
                    borderColor: "color-mix(in srgb, var(--semantic-error) 25%, transparent)",
                  }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--semantic-error)" }}>
                    13px margin
                  </span>
                </div>
                <div className="h-24 rounded-xs" style={{ background: "#f3f4f3" }} />
                <div
                  className="flex h-12 items-center justify-center rounded-xs border-2 border-dashed p-0.5"
                  style={{
                    background: "color-mix(in srgb, var(--semantic-error) 8%, transparent)",
                    borderColor: "color-mix(in srgb, var(--semantic-error) 25%, transparent)",
                  }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--semantic-error)" }}>
                    21px padding
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
