import { CopyValue } from "@/components/foundations/copy-value";
import { tableCardClass, tableCardStyle, tableHeadCell, tableHeadClass, tableHeadStyle, tableRowClass } from "@/components/foundations/table-chrome";
import { Reveal } from "@/components/motion/reveal";

type ZIndexRow = {
  token: string;
  value: string;
  usage: string;
};

const zIndexScale: ZIndexRow[] = [
  {
    token: "z-index-base",
    value: "0",
    usage: "系統的基礎起始點，所有非懸浮物件的預設層級。ex.頁面背景、內容區塊、靜態元素。",
  },
  {
    token: "z-index-dropdown",
    value: "1000",
    usage: "脫離當前容器，但不遮蔽全域導航。ex.下拉選單、氣泡提示 (Tooltips)、上下文選單。",
  },
  {
    token: "z-index-sticky",
    value: "1100",
    usage: "始終鎖定於視窗特定位置，作為操作基標。ex.固定標題列 (Navbar)、側邊導航欄、表格標頭。",
  },
  {
    token: "z-index-modal",
    value: "2000",
    usage: "強制中斷當前任務，要求使用者立即處理。ex.系統對話框、全屏覆蓋層、圖片燈箱。",
  },
  {
    token: "z-index-toast",
    value: "3000",
    usage: "系統最高位階，不受任何操作或彈窗遮蔽。ex.全域成功/錯誤通知、緊急系統警告。",
  },
];

const tableGridCols = "grid-cols-[224px_136px_1fr]";

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
        {title}
      </h3>
    </div>
  );
}

function ZIndexRowView({ row }: { row: ZIndexRow }) {
  return (
    <div className={`grid ${tableGridCols} gap-x-4 ${tableRowClass} py-6`}>
      <div className="flex w-fit items-center gap-1.5">
        <span className="font-mono text-xs font-bold text-(--fc-brand-ink)">{row.token}</span>
        <CopyValue value={row.token} className="size-3 text-(--neutral-400)" />
      </div>
      <span className="text-xs text-[var(--fc-body)]">{row.value}</span>
      <span className="pr-4 text-sm leading-[1.4] text-[var(--fc-body)]">{row.usage}</span>
    </div>
  );
}

type Layer = {
  key: string;
  label?: string;
  inset: string;
  bg: string;
  border: string;
  borderWidth?: number;
  blur?: string;
  labelColor?: string;
  shadow?: string;
};

const isoFace = "flex-none h-[hypot(50cqw,50cqh)] rotate-[-35.26deg] skew-x-[19.47deg] w-[hypot(50cqw,-50cqh)]";

const layers: Layer[] = [
  {
    key: "base",
    inset: "73px -59.65px -73px -59.65px",
    bg: "color-mix(in srgb, var(--fc-eyebrow) 5%, transparent)",
    border: "color-mix(in srgb, var(--fc-eyebrow) 10%, transparent)",
  },
  {
    key: "sticky",
    label: "Sticky",
    inset: "30.57px -59.65px -30.57px -59.65px",
    bg: "var(--fc-plate-1)",
    border: "var(--fc-hairline)",
    blur: "2px",
    labelColor: "var(--fc-plate-label)",
  },
  {
    key: "dropdown",
    label: "Dropdowns",
    inset: "-11.86px -59.65px 11.86px -59.65px",
    bg: "var(--fc-plate-2)",
    border: "var(--fc-hairline)",
    blur: "6px",
    labelColor: "var(--fc-plate-label)",
  },
  {
    key: "modal",
    label: "Modal",
    inset: "-54.28px -59.65px 54.28px -59.65px",
    bg: "var(--fc-plate-3)",
    border: "color-mix(in srgb, var(--fc-eyebrow) 20%, transparent)",
    borderWidth: 2,
    blur: "8px",
    labelColor: "var(--fc-plate-label)",
    shadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
  },
];

export default function FoundationsZIndexPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Z-index</h1>
          <p className="text-lg leading-[1.6] text-(--fc-body)">
            空間階層定義了組件如何在介面的垂直維度中生存，確保每一個物件在 Z 軸上的位置都有跡可循，透過精確的數值分配，消除了視覺上的衝突，並為使用者構建出可預測的互動行為與極致清晰的視覺結構。
          </p>
        </header>
      </Reveal>

      {/* Isometric Visualization */}
      <Reveal>
      <section className="grid grid-cols-1 gap-8 rounded-md px-8 py-8 lg:grid-cols-12" style={{ background: "var(--fc-stage)" }}>
        <div className="flex flex-col gap-6 self-center lg:col-span-5">
          <h3 className="font-sans text-[32px] font-extrabold text-(--fc-brand-ink)">視覺堆疊順序</h3>
          <p className="text-base leading-[1.625] text-(--fc-body)">
            從最底層到最上層的通知，每一個平面在垂直空間中都擁有其專屬的預留位置。
          </p>
          <ul className="flex flex-col gap-3 pt-2">
            <li className="flex items-center gap-3">
              <span className="size-3 shrink-0 rounded-full" style={{ background: "var(--fc-eyebrow)" }} aria-hidden="true" />
              <span className="text-sm text-[var(--fc-heading-strong)]">覆蓋層 (Toast/Modal)</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="size-3 shrink-0 rounded-full" style={{ background: "color-mix(in srgb, var(--fc-eyebrow) 60%, transparent)" }} aria-hidden="true" />
              <span className="text-sm text-[var(--fc-heading-strong)]">工具層 (Sticky/Dropdown)</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="size-3 shrink-0 rounded-full" style={{ background: "color-mix(in srgb, var(--fc-eyebrow) 20%, transparent)" }} aria-hidden="true" />
              <span className="text-sm text-[var(--fc-heading-strong)]">基礎層 (Base)</span>
            </li>
          </ul>
        </div>

        {/* 等角堆疊的板子用負的 inset 往兩側各撐出 60，在窄螢幕上會超出版面。
            它是插圖，窄的時候切掉兩側比把整頁推寬好。 */}
        <div className="flex h-72 items-center justify-center overflow-hidden lg:col-span-7">
          <div className="relative size-72">
            {layers.map((layer) => (
              <div
                key={layer.key}
                className="absolute flex items-center justify-center"
                style={{ inset: layer.inset, containerType: "size" }}
              >
                <div className={isoFace}>
                  <div
                    className="relative flex size-full items-end rounded-xl p-4.25"
                    style={{
                      background: layer.bg,
                      border: `${layer.borderWidth ?? 1}px solid ${layer.border}`,
                      backdropFilter: layer.blur ? `blur(${layer.blur})` : undefined,
                      WebkitBackdropFilter: layer.blur ? `blur(${layer.blur})` : undefined,
                    }}
                  >
                    {layer.shadow ? (
                      <div className="absolute inset-0 rounded-xl" style={{ boxShadow: layer.shadow }} aria-hidden="true" />
                    ) : null}
                    {layer.label ? (
                      <span
                        className="relative font-sans text-[10px] tracking-[1px]"
                        style={{ color: layer.labelColor }}
                      >
                        {layer.label}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}

            {/* Toast chip, floating above the stack */}
            <div className="absolute top-[-71.71px] left-[88.22px] flex h-[72.001px] w-[101.825px] items-center justify-center">
              <div className="flex-none scale-x-87 scale-y-82 rotate-[-35.26deg] skew-x-[19.47deg]">
                <div
                  className="relative flex h-[48.001px] w-[96.002px] items-center justify-center rounded"
                  style={{ background: "var(--fc-eyebrow)" }}
                >
                  <div
                    className="absolute inset-0 rounded"
                    style={{ boxShadow: "0 25px 30px -12px rgba(0,0,0,0.36)" }}
                    aria-hidden="true"
                  />
                  <span className="relative font-sans text-[10px] tracking-[-0.5px] text-(--fc-eyebrow-on)">Toast</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Z-index Scale Table */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Z-index Scale 變數規範" />
        <div className={tableCardClass} style={tableCardStyle}>
          <div className="min-w-[640px]">
            <div className={`grid ${tableGridCols} gap-x-4 ${tableHeadClass}`} style={tableHeadStyle}>
              <span className={tableHeadCell}>Token</span>
              <span className={tableHeadCell}>Value</span>
              <span className={tableHeadCell}>Recommended Usage</span>
            </div>
            <div>
              {zIndexScale.map((row) => (
                <ZIndexRowView key={row.token} row={row} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
