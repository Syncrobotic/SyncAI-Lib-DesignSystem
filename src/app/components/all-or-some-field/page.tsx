"use client";

import { useState } from "react";
import { AllOrSomeField, type AllOrSomeOption } from "@/registry/syncai/ui/all-or-some-field";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2894:316 — All or Some Field（2894:583），從程式碼畫回 Figma；列用的是 Choice Field。 */

const MODULES: AllOrSomeOption[] = [
  { value: "vision", label: "Vision" },
  { value: "speech", label: "Speech" },
  { value: "search", label: "Search" },
  { value: "agents", label: "Agents" },
];

const BOUNDED: AllOrSomeOption[] = [
  ...MODULES.slice(0, 2),
  { value: "search", label: "Search", disabled: true, reason: "Not in your plan" },
  { value: "agents", label: "Agents", disabled: true, reason: "Not in your plan" },
];

function Demo({
  initial,
  options = MODULES,
  allDisabledReason,
}: {
  initial: string[] | null;
  options?: AllOrSomeOption[];
  allDisabledReason?: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <AllOrSomeField
      legend="Licensed modules"
      options={options}
      value={value}
      onValueChange={setValue}
      allDisabledReason={allDisabledReason}
      className="w-full max-w-[400px]"
    />
  );
}

const SECTIONS = [
  {
    title: "01. Some",
    code: `<AllOrSomeField legend="Licensed modules" options={modules} value={["vision"]} onValueChange={setValue} />`,
    footer: "勾滿每一項還是一份固定清單，不會自動變成全部；切到全部再切回來，原本的清單會回來。",
    demo: () => <Demo initial={["vision", "speech"]} />,
  },
  {
    title: "02. All",
    code: `<AllOrSomeField value={null} … />`,
    footer: "null 是全部，之後新增的也算在內，所以不顯示清單。",
    demo: () => <Demo initial={null} />,
  },
  {
    title: "03. None",
    code: `<AllOrSomeField value={[]} … />`,
    footer: "空清單是一個合法答案，清單下方用警示色寫明什麼都不包含。",
    demo: () => <Demo initial={[]} />,
  },
  {
    title: "04. Bounded",
    code: `<AllOrSomeField allDisabledReason="Your plan covers two modules" options={[{ value: "search", disabled: true, reason: "Not in your plan" }, …]} … />`,
    footer: "不能選的項目和全部都把原因寫在標籤下面，而不是只把它變灰。",
    demo: () => <Demo initial={["vision"]} options={BOUNDED} allDisabledReason="Your plan covers two modules" />,
  },
];

export default function AllOrSomeFieldPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            All or Some Field
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            All or Some Field 讓人在包含之後新增項目的全部和一份固定清單之間二選一，選了清單才展開勾選項目。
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
        <PropsTable of={["AllOrSomeField"]} />
      </Reveal>
    </div>
  );
}
