"use client";

import { BarList } from "@/registry/syncai/ui/bar-list";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2724:2 — Bar List（2724:808）：size Default／Compact × state Default／Empty。 */

const DETECTIONS = [
  { label: "Person", value: 4812 },
  { label: "Vehicle", value: 2904 },
  { label: "Robot", value: 1733 },
  { label: "Bicycle", value: 912 },
  { label: "Animal", value: 455 },
  { label: "Package", value: 301 },
  { label: "Cone", value: 120 },
  { label: "Pallet", value: 88 },
  { label: "Forklift", value: 41 },
  { label: "Door", value: 12 },
];

function Ranked({ compact }: { compact?: boolean }) {
  return <BarList className="w-full max-w-[320px]" items={DETECTIONS} max={6} size={compact ? "compact" : "default"} />;
}

function Empty() {
  return (
    <BarList
      className="w-full max-w-[320px]"
      items={[]}
      empty={
        <EmptyState
          size="sm"
          orientation="stacked"
          title="No detections yet"
          description="Counts appear after the first patrol."
        />
      }
    />
  );
}

export default function BarListPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Bar List</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Bar List 是前五到十名的簡短排名清單，每一列是標籤、數值和一條依最大值縮放的 Progress
            長條，只用品牌色一個系列，資料會由大到小排好，超過顯示上限的筆數以 N more 帶過。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Default"
            code={`<BarList items={detections} max={6} />`}
            codeFooter="本身沒有底板，放在 Card、抽屜或表格旁。不要每列換顏色，也不要用狀態色。"
          >
            <PreviewPanel>
              <Ranked />
            </PreviewPanel>
            <PreviewPanel dark>
              <Ranked />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Compact"
            code={`<BarList items={detections} max={6} size="compact" />`}
            codeFooter="字縮成 12、長條縮成 4，給側欄和表格欄位。"
          >
            <PreviewPanel>
              <Ranked compact />
            </PreviewPanel>
            <PreviewPanel dark>
              <Ranked compact />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Empty"
            code={`<BarList
  items={[]}
  empty={<EmptyState size="sm" orientation="stacked" title="No detections yet" description="Counts appear after the first patrol." />}
/>`}
            codeFooter="沒有資料時顯示傳進來的 Empty State。"
          >
            <PreviewPanel>
              <Empty />
            </PreviewPanel>
            <PreviewPanel dark>
              <Empty />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["BarList"]} />
      </Reveal>
    </div>
  );
}
