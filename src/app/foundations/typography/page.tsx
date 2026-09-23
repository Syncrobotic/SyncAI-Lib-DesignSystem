"use client";

import * as React from "react";
import { Segmented } from "@/registry/syncai/ui/segmented";
import { tableCardClass, tableCardStyle, tableHeadCell, tableHeadClass, tableHeadStyle, tableRowClass } from "@/components/foundations/table-chrome";
import { Reveal } from "@/components/motion/reveal";

type FontShowcase = {
  name: string;
  badge: string;
  badgeColor: string;
  familyClass: string;
  weightClass: string;
  sampleWeightClass: string;
  purpose: string;
};

const fontShowcases: FontShowcase[] = [
  {
    name: "Smooch Sans",
    badge: "Brand Expressive",
    badgeColor: "var(--fc-eyebrow)",
    familyClass: "font-brand",
    weightClass: "font-normal",
    sampleWeightClass: "font-normal",
    purpose: "應用於主標題與 H1-H2，透過極限的垂直張力與緊湊字距，形塑出現代科技感與獨特的品牌識別。",
  },
  {
    name: "Roboto",
    badge: "System Functional",
    badgeColor: "var(--fc-body)",
    familyClass: "font-sans",
    weightClass: "font-bold",
    sampleWeightClass: "font-light",
    purpose: "應用於內文、UI 標籤與 H3-H6 副標題。針對高密度的行政管理後台進行優化，確保在複雜資訊環境下仍具備最佳辨識度。",
  },
];

type ScaleRow = {
  tag: string;
  tagFont: "brand" | "sans";
  name: string;
  family: "Smooch Sans" | "Roboto";
  size: number;
  weight: "Black" | "Bold" | "Medium" | "Regular";
  lineHeight: string;
  letterSpacingLabel: string;
  specimenTracking?: string;
  /* 手機版的覆寫，照檔案 1275:14987 那張表。沒寫的欄位兩個模式同值。 */
  mobile?: {
    size?: number;
    lineHeight?: string;
    letterSpacingLabel?: string;
    specimenTracking?: string;
  };
};

type ScaleMode = "desktop" | "mobile";

const weightClassMap: Record<ScaleRow["weight"], string> = {
  Black: "font-black",
  Bold: "font-bold",
  Medium: "font-medium",
  Regular: "font-normal",
};

const typeScale: ScaleRow[] = [
  {
    tag: "H1",
    tagFont: "brand",
    name: "Display Large",
    family: "Smooch Sans",
    size: 64,
    weight: "Black",
    lineHeight: "1.1",
    letterSpacingLabel: "0.02em",
    specimenTracking: "-2px",
    mobile: { size: 32, letterSpacingLabel: "0em", specimenTracking: "normal" },
  },
  {
    tag: "H2",
    tagFont: "brand",
    name: "Headline Medium",
    family: "Smooch Sans",
    size: 48,
    weight: "Bold",
    lineHeight: "1.2",
    letterSpacingLabel: "0.02em",
    specimenTracking: "-2px",
    mobile: { size: 28, letterSpacingLabel: "0em", specimenTracking: "normal" },
  },
  {
    tag: "H3",
    tagFont: "brand",
    name: "Headline Small",
    family: "Roboto",
    size: 32,
    weight: "Regular",
    lineHeight: "1.2",
    letterSpacingLabel: "0",
    mobile: { size: 24 },
  },
  {
    tag: "H4",
    tagFont: "sans",
    name: "Title Large",
    family: "Roboto",
    size: 20,
    weight: "Bold",
    lineHeight: "1.2",
    letterSpacingLabel: "0",
  },
  {
    tag: "H5",
    tagFont: "sans",
    name: "Title Medium",
    family: "Roboto",
    size: 18,
    weight: "Medium",
    lineHeight: "1.2",
    letterSpacingLabel: "0",
  },
  {
    tag: "H6",
    tagFont: "sans",
    name: "Title Small",
    family: "Roboto",
    size: 14,
    weight: "Bold",
    lineHeight: "1.2",
    letterSpacingLabel: "0",
  },
  {
    tag: "-",
    tagFont: "brand",
    name: "Body Large",
    family: "Roboto",
    size: 18,
    weight: "Regular",
    lineHeight: "1.5",
    letterSpacingLabel: "0",
    mobile: { size: 16, lineHeight: "1.6" },
  },
  {
    tag: "-",
    tagFont: "brand",
    name: "Body Medium",
    family: "Roboto",
    size: 16,
    weight: "Regular",
    lineHeight: "1.5",
    letterSpacingLabel: "0",
    mobile: { size: 14, lineHeight: "1.6" },
  },
  {
    tag: "-",
    tagFont: "brand",
    name: "Body Small",
    family: "Roboto",
    size: 14,
    weight: "Regular",
    lineHeight: "1.5",
    letterSpacingLabel: "0",
    mobile: { size: 12, lineHeight: "1.6" },
  },
  {
    tag: "-",
    tagFont: "brand",
    name: "Label / Caption",
    family: "Roboto",
    size: 10,
    weight: "Bold",
    lineHeight: "1.2",
    letterSpacingLabel: "0.01em",
    specimenTracking: "1px",
  },
];

const tableGridCols = "grid-cols-[64px_minmax(160px,1fr)_110px_70px_90px_100px_130px]";

function DividerLabel({ label }: { label: string }) {
  return (
    <div className="flex w-full items-center gap-4">
      <div className="h-px flex-1" style={{ background: "var(--fc-section-rule)" }} />
      <span className="font-sans shrink-0 text-sm font-black tracking-[4.2px] uppercase text-(--fc-body)">
        {label}
      </span>
      <div className="h-px flex-1" style={{ background: "var(--fc-section-rule)" }} />
    </div>
  );
}

function FontCard({ item }: { item: FontShowcase }) {
  return (
    <div className="flex flex-col gap-10 rounded-xl border border-[rgba(201,196,212,0.15)] bg-(--bg-surface) p-8 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] sm:p-10">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className={`${item.familyClass} ${item.weightClass} text-[32px] text-(--fc-heading-strong)`}>{item.name}</p>
          <p className="font-sans text-xs font-bold tracking-[1.2px] uppercase" style={{ color: item.badgeColor }}>
            {item.badge}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
          {/* spec-exempt（字級）：這是字樣標本，用來看字形本身，不是頁面上的一段字。 */}
        <p
          className={`${item.familyClass} ${item.sampleWeightClass} text-[140px] leading-[0.8] text-(--fc-heading-strong)`}
          style={{ letterSpacing: item.name === "Smooch Sans" ? "-7px" : "-3.5px" }}
        >
          Aa
        </p>
        <div className="flex flex-col gap-1">
          <p className={`${item.familyClass} ${item.sampleWeightClass} text-2xl leading-[1.2] text-(--fc-heading-strong)`}>
            The quick brown fox jumps over the lazy dog.
          </p>
          <p className={`${item.familyClass} ${item.sampleWeightClass} text-2xl leading-[1.2] text-(--text-disabled)`}>
            0123456789 &amp;?!@#
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-[rgba(201,196,212,0.2)] pt-8">
        <p className={tableHeadCell}>Core Purpose</p>
        <p className="text-sm leading-[1.6] text-(--fc-body)">{item.purpose}</p>
      </div>
    </div>
  );
}

function ScaleRowView({ row, mode }: { row: ScaleRow; mode: ScaleMode }) {
  const familyClass = row.family === "Smooch Sans" ? "font-brand" : "font-sans";
  const tagClass = row.tagFont === "brand" ? "font-brand" : "font-sans";
  // 手機版沒給值的欄位，兩個模式是同一個值。
  const override = mode === "mobile" ? row.mobile : undefined;
  const size = override?.size ?? row.size;
  const lineHeight = override?.lineHeight ?? row.lineHeight;
  const letterSpacingLabel = override?.letterSpacingLabel ?? row.letterSpacingLabel;
  const specimenTracking = override?.specimenTracking ?? row.specimenTracking;

  return (
    <div
      className={`grid ${tableGridCols} gap-x-2 ${tableRowClass} py-6`}
    >
      <span className={`${tagClass} font-normal text-(--fc-heading-strong)`} style={{ fontSize: size }}>
        {row.tag}
      </span>
      <span
        className={`${familyClass} ${weightClassMap[row.weight]} text-(--fc-heading-strong)`}
        style={{
          fontSize: size,
          lineHeight,
          letterSpacing: specimenTracking,
        }}
      >
        {row.name}
      </span>
      <span className="font-sans text-sm text-(--fc-body)">
        {row.family}
      </span>
      <span className="font-mono text-sm font-bold" style={{ color: "var(--fc-eyebrow)" }}>
        {size}px
      </span>
      <span className="font-sans text-sm text-(--fc-body)">
        {row.weight}
      </span>
      <span className="font-sans text-sm text-(--fc-body)">
        {lineHeight}
      </span>
      <span className="font-sans text-sm text-(--fc-body)">{letterSpacingLabel}</span>
    </div>
  );
}

/**
 * 「流體縮放」用講的不如用看的：同一個畫面把寬度收窄，顯示級的色塊跟著壓，
 * 內文的線幾乎不動，收到某個點內文還會多折一行出來 —— 這正是左邊那段字在
 * 說的事。
 *
 * 動的幅度跟著檔案的真實比例走：框 200 → 100（對半），顯示級 34 → 17，也就是
 * H1 的 64 → 32；內文 8 → 7，對應 18 → 16。時間用系統的
 * --easing-standard，每一層晚一點點起步，看起來像版面重排而不是整張圖縮放。
 */
function ResponsiveDemo({ mode }: { mode: ScaleMode }) {
  const mobile = mode === "mobile";
  /** 900ms 是量出來的：700 太快，看不清楚內文那行是什麼時候折出來的。 */
  const move = (delay = 0) => ({
    transition: `all 900ms var(--easing-standard) ${delay}ms`,
  });

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative overflow-hidden rounded-xl border border-(--fc-hairline) bg-(--bg-surface) motion-reduce:transition-none"
        style={{
          width: mobile ? 100 : 200,
          height: 208,
          // 窄的時候離手比較近，陰影收一點。
          boxShadow: mobile
            ? "0 10px 18px -6px rgba(0,0,0,0.12), 0 4px 6px -4px rgba(0,0,0,0.08)"
            : "0 22px 28px -6px rgba(0,0,0,0.14), 0 10px 12px -8px rgba(0,0,0,0.1)",
          ...move(),
        }}
      >
        {/* 頂上那條小標籤 */}
        <div
          className="absolute rounded-sm bg-(--brand-syncrobotic)/20 motion-reduce:transition-none"
          style={{
            left: mobile ? 12 : 18,
            right: mobile ? 12 : 18,
            top: mobile ? 12 : 18,
            height: mobile ? 10 : 14,
            ...move(40),
          }}
        />
        {/* 兩條顯示級的色塊：壓縮的主角，所以它們先動。 */}
        <div
          className="absolute rounded-sm bg-(--fc-sidebar-heading) motion-reduce:transition-none"
          style={{
            left: mobile ? 12 : 18,
            right: mobile ? 12 : 18,
            top: mobile ? 30 : 42,
            height: mobile ? 17 : 34,
            ...move(),
          }}
        />
        <div
          className="absolute rounded-sm bg-(--fc-sidebar-heading) motion-reduce:transition-none"
          style={{
            left: mobile ? 12 : 18,
            right: mobile ? 12 : 74,
            top: mobile ? 53 : 84,
            height: mobile ? 17 : 34,
            ...move(),
          }}
        />
        {/* 內文幾乎不動，只是行距收一點、而且多折出第四行。 */}
        <div
          className="absolute flex flex-col motion-reduce:transition-none"
          style={{
            left: mobile ? 12 : 18,
            right: mobile ? 12 : 18,
            top: mobile ? 94 : 134,
            gap: mobile ? 7 : 9,
            ...move(80),
          }}
        >
          {[0, 1, 2, 3].map((line) => (
            <div
              key={line}
              className="rounded-sm bg-(--fc-body)/12 motion-reduce:transition-none"
              style={{
                height: mobile ? 7 : 8,
                width: line === 2 && !mobile ? "58%" : "100%",
                // 第四行只有窄的時候才折得出來，而且是最後才出現的那一層。
                opacity: line === 3 ? (mobile ? 1 : 0) : 1,
                ...move(100 + line * 40),
              }}
            />
          ))}
        </div>
      </div>

      {/* 說明跟著同一個狀態走，不然畫面已經變了、字還在說上一個。 */}
      <p
        className="font-sans text-xs font-bold tracking-[1px] uppercase motion-reduce:transition-none"
        style={{
          color: mobile ? "var(--text-disabled)" : "var(--fc-eyebrow)",
          transition: "color 900ms var(--easing-standard)",
        }}
      >
        {mobile ? "Mobile View" : "Desktop View"}
      </p>
    </div>
  );
}

export default function FoundationsTypographyPage() {
  // 檔案裡那組 Segmented 是真的控制項，不是裝飾 —— 切過去表格就換成手機版的級數。
  const [mode, setMode] = React.useState<ScaleMode>("desktop");
  // 右下那台示意裝置自己來回縮放，直到有人動了上面的切換 —— 之後它就跟著人走，
  // 不再自作主張。系統設定為減少動態時完全不跑。
  const [demo, setDemo] = React.useState<ScaleMode>("desktop");
  const [auto, setAuto] = React.useState(true);

  React.useEffect(() => {
    if (!auto) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setDemo((current) => (current === "desktop" ? "mobile" : "desktop")), 3400);
    return () => window.clearInterval(id);
  }, [auto]);

  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Typography</h1>
          <p className="text-lg leading-[1.6] text-(--fc-body)">
            SyncAI 的字體系統由品牌張力與功能精準雙軸構成，透過雙字體架構建立視覺對比，標題使用具張力的設計字體強化品牌個性，內文則回歸系統級的功能性字體，確保系統在處理系統監控與行政管理介面等複雜資訊時，仍能保有極高的辨識效率。
          </p>
        </header>
      </Reveal>

      {/* Dual Font Strategy */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <DividerLabel label="Dual Font Strategy" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {fontShowcases.map((item) => (
            <FontCard key={item.name} item={item} />
          ))}
        </div>
      </section>
      </Reveal>

      {/* Type Scale Table */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <div className="flex items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
          <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
            Type Scale Table 字體比例規範表
          </h3>
          {/* 用系統自己的 Segmented，不是這一頁再刻一組同樣的膠囊。 */}
          <Segmented
            aria-label="字級模式"
            className="hidden shrink-0 sm:flex"
            options={[
              { value: "desktop", label: "Desktop" },
              { value: "mobile", label: "Mobile" },
            ]}
            value={mode}
            onValueChange={(next) => {
              setMode(next as ScaleMode);
              setDemo(next as ScaleMode);
              setAuto(false);
            }}
          />
        </div>

        <div className={tableCardClass} style={tableCardStyle}>
          <div className="min-w-180">
            <div className={`grid ${tableGridCols} gap-x-2 ${tableHeadClass}`} style={tableHeadStyle}>
              <span className={tableHeadCell}>Tag</span>
              <span className={tableHeadCell}>Style Name</span>
              <span className={tableHeadCell}>Family</span>
              <span className={tableHeadCell}>Size</span>
              <span className={tableHeadCell}>Weight</span>
              <span className={tableHeadCell}>Line Height</span>
              <span className={tableHeadCell}>Letter Spacing</span>
            </div>
            <div>
              {typeScale.map((row, i) => (
                <ScaleRowView key={`${row.name}-${i}`} row={row} mode={mode} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Responsive Scale */}
      <Reveal>
      {/* 文字與示意圖對半（原本 1:2，中間站過 2:3）：那段字寬一點才不會折成
          五六行，示意圖裡最寬的裝置是 200，一半的欄寬仍然很寬鬆。 */}
      <section className="grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
        <div className="flex flex-col gap-4">
          <h3
            className="border-b pb-2 font-sans text-2xl font-bold tracking-[-0.02px]"
            style={{ borderColor: "var(--fc-section-rule)", color: "var(--fc-anchor-grey)" }}
          >
            Responsive Scale
          </h3>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            採用流體縮放邏輯以適應多端環境，當視窗維度縮小時，系統會動態壓縮「顯示標題」與「內文」之間的對比比例，確保大型樣式在小螢幕上不至於反客為主，同時維持資訊整體的清晰度與介面平衡感。
          </p>
        </div>

        {/* 檔案（1275:14849）給的是一層很淡的紫灰漸層（量到 var(--neutral-200) → var(--neutral-200)），
            原本這裡是 var(--neutral-100) —— 偏綠的灰，在一整頁淡紫裡自己一國。寫成品牌紫
            疊在頁面底色上，比釘死兩個十六進位更跟得住 token。 */}
        <div
          className="flex h-64 items-center justify-center gap-8 rounded-xl border p-8"
          style={{
            background:
              "linear-gradient(135deg, color-mix(in srgb, var(--brand-syncrobotic) 6%, var(--fc-page-bg)) 0%, color-mix(in srgb, var(--brand-syncrobotic) 9%, var(--fc-page-bg)) 100%)",
            borderColor: "var(--fc-hairline)",
          }}
        >
          <ResponsiveDemo mode={demo} />
        </div>
      </section>
      </Reveal>
    </div>
  );
}
