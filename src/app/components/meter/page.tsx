"use client";

import { Meter } from "@/registry/syncai/ui/meter";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2679:2 — Meter（2679:257）：Stacked／Inline × Normal／Low／Critical。 */

function Stacked() {
  return (
    <div className="flex w-full max-w-[240px] flex-col gap-6">
      <Meter label="Battery" value={82} />
      <Meter label="Battery" value={24} />
      <Meter label="Battery" value={8} />
    </div>
  );
}

function Inline() {
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-4">
      <Meter layout="inline" label="Battery" value={82} />
      <Meter layout="inline" label="Storage" value={24} />
      <Meter layout="inline" label="Signal" value={15} low={40} critical={20} />
    </div>
  );
}

export default function MeterPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Meter</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Meter 顯示電量、儲存空間或訊號這類有門檻的量值，外觀跟 Progress 一樣，預設低於 30% 時轉成 Warning 並標上 LOW、低於 10% 時轉成 Critical，門檻可以依量值用 low 和 critical 調整，軌道上的兩條灰色刻度讓人看得出離門檻還有多遠。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Stacked"
            code={`<Meter label="Battery" value={82} />
<Meter label="Battery" value={24} />
<Meter label="Battery" value={8} />`}
            codeFooter="軌道就是 Progress md，LOW 和 CRITICAL 是 Inline Status 的 eyebrow，等級由 value 對照 low 和 critical 自己算，預設 30 和 10。"
          >
            <PreviewPanel>
              <Stacked />
            </PreviewPanel>
            <PreviewPanel dark>
              <Stacked />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Inline"
            code={`<Meter layout="inline" label="Battery" value={82} />
<Meter layout="inline" label="Storage" value={24} />
<Meter layout="inline" label="Signal" value={15} low={40} critical={20} />`}
            codeFooter="放在表格列或卡片底部。標籤固定 64 寬、數值區固定 112 寬靠右，軌道填滿中間，所以疊在一起的幾列起點和終點都對齊。Signal 這列把門檻改成 40 和 20，刻度也跟著移過去。"
          >
            <PreviewPanel>
              <Inline />
            </PreviewPanel>
            <PreviewPanel dark>
              <Inline />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Meter"]} />
      </Reveal>
    </div>
  );
}
