import {
  Statistic,
  StatisticHeader,
  StatisticLabel,
  StatisticValue,
  StatisticTrend,
  StatisticMeta,
  StatisticSparkline,
} from "@/registry/syncai/ui/statistic";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* ------------------------------------------ Shared demo data ------------------------------------------ */

const marketPulseSeries = [20, 34, 15, 28, 44, 24, 38, 55, 33, 50];

/* ------------------------------------------- 01. Standard ------------------------------------------- */

function StandardDemo({ variant }: { variant: "card" | "gradient" }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <Statistic variant={variant} className="max-w-[380px]">
        <StatisticHeader>
          <StatisticLabel>Conversion Rate</StatisticLabel>
          <StatisticTrend direction="up" value="+12.5%" />
        </StatisticHeader>
        <StatisticValue value="18.2" suffix="%" />
        <StatisticMeta>最後更新：12:00 PM</StatisticMeta>
      </Statistic>

      <Statistic variant={variant} className="max-w-[380px]">
        <StatisticLabel>Market Pulse</StatisticLabel>
        <StatisticValue value="42,910" prefix="$" />
        <StatisticSparkline data={marketPulseSeries} />
      </Statistic>
    </div>
  );
}

/* --------------------------------------------------- Page --------------------------------------------------- */

export default function StatisticPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Statistic / KPI</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Statistic / KPI</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Statistic
            元件用於展示產品或業務的核心關鍵指標（如：營收、轉換率、活躍用戶數），透過極具衝擊力的字級階層突顯核心數值，並可整合趨勢標籤與歷史對照，幫助使用者能快速掌握業務健康度。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Standard"
            code={`<Statistic variant="card">\n  <StatisticHeader>\n    <StatisticLabel>Conversion Rate</StatisticLabel>\n    <StatisticTrend direction="up" value="+12.5%" />\n  </StatisticHeader>\n  <StatisticValue value="18.2" suffix="%" />\n  <StatisticMeta>最後更新：12:00 PM</StatisticMeta>\n</Statistic>\n\n<Statistic variant="card">\n  <StatisticLabel>Market Pulse</StatisticLabel>\n  <StatisticValue value="42,910" prefix="$" />\n  <StatisticSparkline data={[20, 34, 15, 28, 44, 24, 38, 55, 33, 50]} />\n</Statistic>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <StandardDemo variant="card" />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <StandardDemo variant="card" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Gradient"
            code={`<Statistic variant="gradient">\n  <StatisticHeader>\n    <StatisticLabel>Conversion Rate</StatisticLabel>\n    <StatisticTrend direction="up" value="+12.5%" />\n  </StatisticHeader>\n  <StatisticValue value="18.2" suffix="%" />\n  <StatisticMeta>最後更新：12:00 PM</StatisticMeta>\n</Statistic>\n\n<Statistic variant="gradient">\n  <StatisticLabel>Market Pulse</StatisticLabel>\n  <StatisticValue value="42,910" prefix="$" />\n  <StatisticSparkline data={[20, 34, 15, 28, 44, 24, 38, 55, 33, 50]} />\n</Statistic>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <StandardDemo variant="gradient" />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <StandardDemo variant="gradient" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
