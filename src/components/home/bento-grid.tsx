import Image from "next/image";
import { Accessibility, ArrowRight, LayoutGrid, Palette, Type } from "lucide-react";
import { BrandSegmented } from "@/components/home/brand-segmented";
import { Stagger, StaggerItem } from "@/components/motion/stagger";

const chips = ["Tokens", "Atomic Design", "Variable Mapping"];

const changelog = [
  {
    version: "v1.0.2",
    date: "Jul 24, 2026",
    title: "視覺層次重構",
    badgeClass: "bg-(--bg-surface) text-[var(--fc-brand-ink)]",
    bordered: true,
  },
  {
    version: "v1.0.1",
    date: "Feb 10, 2026",
    title: "初版系統規劃",
    badgeClass: "bg-white/20 text-white",
    bordered: false,
  },
];

function CardShell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative flex flex-col gap-4 overflow-hidden rounded-md border border-[rgba(83,71,168,0.1)] bg-(--bg-surface) p-8 transition-transform duration-200 ease-out motion-safe:hover:-translate-y-1 hover:shadow-lg ${className}`}
    >
      {children}
    </div>
  );
}

function CardIcon({ children }: { children: React.ReactNode }) {
  return <div className="text-[var(--fc-brand-ink)]">{children}</div>;
}

export function BentoGrid() {
  return (
    <Stagger whileInView className="grid w-full grid-cols-1 gap-6 md:grid-cols-3">
      {/* Column 1: dynamic color system + typography */}
      <StaggerItem className="flex flex-col gap-6">
        <CardShell>
          <CardIcon>
            <Palette className="size-7.5" aria-hidden="true" />
          </CardIcon>
          <h3 className="text-2xl leading-8 text-(--text-primary)">動態色彩系統</h3>
          <p className="text-base leading-6.5 text-(--text-secondary)">
            透過跨品牌的語意色階與層次感系統，讓品牌個性輕鬆轉換，不只是顏色，更是視覺層次。
          </p>
          <BrandSegmented />
          <div className="flex gap-4 pt-2">
            <span className="size-12 rounded-full border border-white bg-[var(--brand-syncrobotic)] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]" />
            {/* spec-exempt（色碼）：這三顆是色票，畫的是那三個值本人。原本後兩顆吃
                --fc-sidebar-heading 與 --fc-anchor-grey —— 那兩個是文件站的「標題色」，
                深色下會翻成淺階，於是同一組色票在深色模式變成另外三個顏色。 */}
            <span className="size-12 rounded-full border border-white bg-[#2d2463] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]" />
            <span className="size-12 rounded-full border border-white bg-[#515353] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]" />
          </div>
          <Palette
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-14 size-60 rotate-12 text-[var(--fc-nav-active)] opacity-[0.03]"
          />
        </CardShell>

        <CardShell>
          <CardIcon>
            <Type className="size-7.5" aria-hidden="true" />
          </CardIcon>
          <h3 className="text-2xl leading-8 text-(--text-primary)">品牌字體排版</h3>
          <p className="text-base leading-6.5 text-(--text-secondary)">
            定義各產品品牌的字體階層架構，確保跨螢幕、跨裝置上的最佳閱讀體驗與視覺一致性。
          </p>
          <div className="flex flex-col gap-4 border-t border-[rgba(83,71,168,0.05)] pt-8">
            <p className="font-brand text-[64px] font-black leading-none tracking-[-2px] text-(--text-secondary)">
              Headline 1
            </p>
            <p className="text-[32px] text-(--text-secondary)">Subtitle 1</p>
            <p className="text-lg text-(--text-secondary)">Body text specimen</p>
          </div>
        </CardShell>
      </StaggerItem>

      {/* Column 2: component logic (dark) + accessibility */}
      <StaggerItem className="flex flex-col gap-6">
        {/* 這塊是圖片的襯底（圖只有 60% 不透明），不是會跟著主題走的面板；吃標題色的話
            深色模式會翻成淡紫，整張圖被洗白。 */}
        <div className="relative h-125 overflow-hidden rounded-md bg-[#2d2463]">
          <div className="absolute inset-0 opacity-60">
            <Image
              src="/brand/component-logic.png"
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[rgba(83,71,168,0.8)] mix-blend-hue" />
          </div>
          <div className="absolute inset-0 flex flex-col items-start justify-end bg-linear-to-t from-[var(--fc-sidebar-heading)] via-[rgba(45,36,99,0.4)] via-50% to-[rgba(45,36,99,0)] p-10">
            <h3 className="text-[32px] leading-10 text-white">可擴展的組件邏輯</h3>
            <p className="max-w-md pt-4 text-lg leading-7 text-[rgba(245,244,250,0.8)]">
              深入組件底層結構，定義嚴謹的空間與樣式變數，透過模組化的建構邏輯，為多品牌產品提供穩固且具備高度擴展性的介面基石。
            </p>
          </div>
        </div>

        <CardShell>
          <CardIcon>
            <Accessibility className="size-7.5" aria-hidden="true" />
          </CardIcon>
          <h3 className="text-2xl leading-8 text-(--text-primary)">全方位包容性</h3>
          <p className="text-base leading-6.5 text-(--text-secondary)">
            將國際無障礙標準 WCAG 2.1 融入核心結構，讓每一位使用者都能享受到流暢且高品質的產品體驗。
          </p>
        </CardShell>
      </StaggerItem>

      {/* Column 3: cross-brand component library + changelog */}
      <StaggerItem className="flex flex-col gap-6">
        <CardShell>
          <CardIcon>
            <LayoutGrid className="size-7.5" aria-hidden="true" />
          </CardIcon>
          <h3 className="text-2xl leading-8 text-(--text-primary)">跨品牌組件庫</h3>
          <p className="text-base leading-6.5 text-(--text-secondary)">
            收錄超過 50 個功能性 UI 零件，透過 Design Tokens 實現跨品牌風格的瞬間轉換，無縫適配您的產品線。
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {chips.map((chip) => (
              <span
                key={chip}
                className="font-sans rounded border border-[rgba(83,71,168,0.1)] bg-[rgba(83,71,168,0.05)] px-3 py-1 text-[10px] font-bold text-[var(--fc-brand-ink)]"
              >
                {chip}
              </span>
            ))}
          </div>
        </CardShell>

        <div
          className="flex min-h-105 flex-1 flex-col justify-between rounded-lg p-10 shadow-[0_20px_25px_-5px_rgba(83,71,168,0.2),0_8px_10px_-6px_rgba(83,71,168,0.2)]"
          style={{
            backgroundImage:
              "linear-gradient(151deg, var(--brand-syncrobotic) 47.653%, var(--fc-sidebar-heading) 99.654%)",
          }}
        >
          <div className="flex flex-col gap-6 pb-8">
            <h2 className="text-[32px] leading-9 text-white">近期更新紀錄</h2>
            <p className="text-base leading-6.5 text-white/80">
              我們專注於打磨產品的每一個技術細節，透過持續的迭代與優化，確保您在開發過程中始終擁有穩定、流暢的體驗。
            </p>
          </div>

          <div className="flex flex-col gap-6">
            {changelog.map((entry) => (
              <div
                key={entry.version}
                className={
                  entry.bordered
                    ? "flex flex-col gap-2 border-b border-white/10 pb-6"
                    : "flex flex-col gap-2 pb-2"
                }
              >
                <div className="font-sans flex items-center gap-3">
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${entry.badgeClass}`}>
                    {entry.version}
                  </span>
                  <span className="text-[10px] text-white/70">{entry.date}</span>
                </div>
                <p className="text-lg leading-7 text-white">{entry.title}</p>
              </div>
            ))}

            <button
              type="button"
              className="font-sans inline-flex h-10 w-fit items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 text-sm tracking-[1.4px] text-white/90 shadow-[0_0_15px_0_rgba(255,255,255,0.05)] backdrop-blur-sm"
            >
              看看我們改了什麼
              <ArrowRight className="size-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </StaggerItem>
    </Stagger>
  );
}
