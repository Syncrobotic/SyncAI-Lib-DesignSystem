"use client";

import { useState } from "react";
import { LoadMore } from "@/registry/syncai/ui/load-more";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2684:2 — Load More（2684:377）：Idle／Loading／End。 */

const TOTAL = 53;
const STEP = 12;

function Batches() {
  const [shown, setShown] = useState(STEP);
  const [loading, setLoading] = useState(false);
  const load = () => {
    setLoading(true);
    setTimeout(() => {
      setShown((n) => Math.min(TOTAL, n + STEP));
      setLoading(false);
    }, 1200);
  };
  return (
    <div className="flex w-full max-w-[360px] flex-col items-stretch">
      <LoadMore shown={shown} total={TOTAL} step={STEP} loading={loading} onLoadMore={load} />
      {shown >= TOTAL ? (
        <button
          type="button"
          className="self-center text-[12px] text-(--text-secondary) underline"
          onClick={() => setShown(STEP)}
        >
          Reset demo
        </button>
      ) : null}
    </div>
  );
}

export default function LoadMorePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Load More</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Load More 放在分批載入的列表底部，平常顯示目前筆數和一顆寫明下一批與剩餘數量的按鈕，載入時由 Spinner
            取代按鈕，全部載完後只留下 Showing all 的總數。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Batches"
            code={`<LoadMore shown={shown} total={53} step={12} loading={loading} onLoadMore={load} />`}
            codeFooter="按鈕是 Secondary Small。筆數那行是 aria-live，載入完成時讀屏會念出新的數字。"
          >
            <PreviewPanel>
              <Batches />
            </PreviewPanel>
            <PreviewPanel dark>
              <Batches />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["LoadMore"]} />
      </Reveal>
    </div>
  );
}
