"use client";

import { useState } from "react";
import { QuotaField } from "@/registry/syncai/ui/quota-field";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2894:584 — Quota Field（2894:769），從程式碼畫回 Figma；上面是 Choice Field 的 Switch 列，下面是 Input Group。 */

function Demo({ initial, used = 8 }: { initial: number | null; used?: number }) {
  const [value, setValue] = useState(initial);
  return (
    <QuotaField
      legend="Device seats"
      unit="devices"
      used={used}
      initialLimit={10}
      max={500}
      value={value}
      onValueChange={setValue}
      className="w-full max-w-[400px]"
    />
  );
}

const SECTIONS = [
  {
    title: "01. Limit",
    code: `<QuotaField legend="Device seats" unit="devices" used={8} value={10} onValueChange={setValue} />`,
    footer: "清空輸入框不會送出任何值，離開時放回上一個數字；上下鍵和兩側按鈕都照 step 增減。",
    demo: () => <Demo initial={10} />,
  },
  {
    title: "02. Unlimited",
    code: `<QuotaField value={null} … />`,
    footer: "null 是不限，關掉開關時會回到上一次的數字。",
    demo: () => <Demo initial={null} />,
  },
  {
    title: "03. Zero",
    code: `<QuotaField value={0} used={0} … />`,
    footer: "0 是一個都不允許，和不限是兩種不同的答案。",
    demo: () => <Demo initial={0} used={0} />,
  },
  {
    title: "04. Over",
    code: `<QuotaField value={5} used={8} … />`,
    footer: "用量超過上限時，用量那行換成警示色並說明不能再新增。",
    demo: () => <Demo initial={5} />,
  },
];

export default function QuotaFieldPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Quota Field</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Quota Field 用一個不限開關和一個數字框設定上限，讓不限、零和任何數字都是清楚不同的答案，並在下方顯示目前用量。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>{s.demo()}</PreviewPanel>
              <PreviewPanel dark>{s.demo()}</PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["QuotaField"]} />
      </Reveal>
    </div>
  );
}
