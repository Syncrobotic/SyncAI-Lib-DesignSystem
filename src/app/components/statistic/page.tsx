"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "framer-motion";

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
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* ------------------------------------------ Shared demo data ------------------------------------------
 * A KPI is a reading, not a picture: the number moves and the line moves under
 * it. So Market Pulse runs as a feed here — a new sample every 2s, the curve
 * tweening to it and the headline running up or down to match — rather than
 * standing still and claiming to be a chart.
 *
 * The opening seven samples are 491:7884's own points, read off the exported
 * polyline and rebased into dollars so the shape the file draws is the shape
 * that renders and the last one is its $42,910. Conversion Rate stays put: it
 * is a periodic figure with a "last updated" stamp on it, and a number that
 * contradicts its own timestamp every two seconds would be the fake one.
 *
 * Nothing ticks off-screen, and reduced motion holds the opening frame. */

const marketPulseSeries = [41610, 40600, 44350, 39870, 42480, 38000, 42910];

const TICK_MS = 2000;

/** en-US grouping without Intl, so the server and the client agree exactly. */
const group = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

function useMarketPulse() {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-40px" });
  const reduced = useReducedMotion();
  const [series, setSeries] = React.useState(marketPulseSeries);

  React.useEffect(() => {
    if (!inView || reduced) return;
    const id = setInterval(() => {
      setSeries((prev) => {
        const last = prev[prev.length - 1];
        // A bounded walk: enough movement to read as live, never enough to
        // leave the band the file's own samples sit in.
        const next = Math.min(45000, Math.max(37500, last + (Math.random() - 0.5) * 2600));
        return [...prev.slice(1), next];
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, [inView, reduced]);

  return { ref, series, value: series[series.length - 1] };
}

/** Runs the headline from wherever it is to `target` instead of cutting to it. */
function useTweened(target: number, duration = 700) {
  const [shown, setShown] = React.useState(target);
  const from = React.useRef(target);

  React.useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = a + (target - a) * eased;
      from.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return shown;
}

/* ------------------------------------------- 01. Standard ------------------------------------------- */

function StandardDemo({ variant }: { variant: "card" | "gradient" }) {
  const { ref, series, value } = useMarketPulse();
  const shown = useTweened(value);

  return (
    // 491:7865 / 491:7877 are 336 wide and centred in the panel, 16 apart.
    <div ref={ref} className="mx-auto flex w-full max-w-[336px] flex-col gap-4">
      <Statistic variant={variant}>
        <StatisticHeader>
          <StatisticLabel>Conversion Rate</StatisticLabel>
          <StatisticTrend direction="up" value="+12.5%" />
        </StatisticHeader>
        <StatisticValue value="18.2" suffix="%" />
        <StatisticMeta>最後更新：12:00 PM</StatisticMeta>
      </Statistic>

      <Statistic variant={variant}>
        <StatisticLabel>Market Pulse</StatisticLabel>
        <StatisticValue value={group(shown)} prefix="$" />
        <StatisticSparkline data={series} />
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Statistic / KPI</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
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
            code={`<Statistic variant="card">\n  <StatisticHeader>\n    <StatisticLabel>Conversion Rate</StatisticLabel>\n    <StatisticTrend direction="up" value="+12.5%" />\n  </StatisticHeader>\n  <StatisticValue value="18.2" suffix="%" />\n  <StatisticMeta>最後更新：12:00 PM</StatisticMeta>\n</Statistic>\n\n<Statistic variant="card">\n  <StatisticLabel>Market Pulse</StatisticLabel>\n  <StatisticValue value="42,910" prefix="$" />\n  <StatisticSparkline data={series} />\n</Statistic>`}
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
            code={`<Statistic variant="gradient">\n  <StatisticHeader>\n    <StatisticLabel>Conversion Rate</StatisticLabel>\n    <StatisticTrend direction="up" value="+12.5%" />\n  </StatisticHeader>\n  <StatisticValue value="18.2" suffix="%" />\n  <StatisticMeta>最後更新：12:00 PM</StatisticMeta>\n</Statistic>\n\n<Statistic variant="gradient">\n  <StatisticLabel>Market Pulse</StatisticLabel>\n  <StatisticValue value="42,910" prefix="$" />\n  <StatisticSparkline data={series} />\n</Statistic>`}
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

      <Reveal>
        <PropsTable of={["Statistic", "StatisticValue", "StatisticTrend", "StatisticSparkline"]} />
      </Reveal>
    </div>
  );
}
