"use client";

import { ShareBar } from "@/registry/syncai/ui/share-bar";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2724:2 — Share Bar（2724:536）：legend Shown／Hidden × parts 3／4。 */

const IMAGES = [
  { label: "Train", value: 18240 },
  { label: "Validation", value: 2280 },
  { label: "Test", value: 2310 },
];

const MISSIONS = [
  { label: "Patrol", value: 412 },
  { label: "Inspection", value: 188 },
  { label: "Escort", value: 96 },
  { label: "Delivery", value: 31 },
  { label: "Charging run", value: 23 },
];

function WithLegend() {
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-8">
      <ShareBar label="Images by use" total="22,830 images" parts={IMAGES} />
      <ShareBar label="Missions by type" total="750 missions" parts={MISSIONS} />
    </div>
  );
}

function InTable() {
  return (
    <table className="w-full max-w-[360px] text-left text-[12px]/[18px]">
      <thead className="text-(--text-secondary)">
        <tr>
          <th className="pb-2 font-medium">Dataset</th>
          <th className="w-40 pb-2 font-medium">Split</th>
        </tr>
      </thead>
      <tbody className="text-(--text-primary)">
        {[
          ["Warehouse B", [8, 1, 1]],
          ["Loading dock", [6, 2, 2]],
          ["Night patrol", [7, 2, 1]],
        ].map(([name, split]) => (
          <tr key={name as string}>
            <td className="py-2">{name as string}</td>
            <td className="py-2">
              <ShareBar
                legend={false}
                label={`${name} split`}
                parts={(split as number[]).map((value, i) => ({ label: ["Train", "Validation", "Test"][i], value }))}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ShareBarPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Share Bar</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Share Bar 是一條細長的堆疊長條，呈現一個整體被分成哪幾部分，配色依提供的順序沿用 Chart
            的四個系列色，超過四部分時把其餘合併成 Other，圖例同時列出名稱、數值與占比，不只靠顏色辨識。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. With legend"
            code={`<ShareBar label="Images by use" total="22,830 images" parts={[
  { label: "Train", value: 18240 },
  { label: "Validation", value: 2280 },
  { label: "Test", value: 2310 },
]} />`}
            codeFooter="區段之間隔 2px，軌道和 Progress 同一條。第二個例子給了五部分，第四部分起合併成 Other。"
          >
            <PreviewPanel>
              <WithLegend />
            </PreviewPanel>
            <PreviewPanel dark>
              <WithLegend />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. In a table"
            code={`<ShareBar legend={false} label="Warehouse B split" parts={split} />`}
            codeFooter="放進表格欄位時關掉圖例，只留長條；讀屏仍會念出每一部分的占比，表格外要另外放一次圖例。"
          >
            <PreviewPanel>
              <InTable />
            </PreviewPanel>
            <PreviewPanel dark>
              <InTable />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["ShareBar"]} />
      </Reveal>
    </div>
  );
}
