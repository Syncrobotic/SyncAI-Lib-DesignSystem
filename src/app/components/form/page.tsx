"use client";

import { useState } from "react";
import { FormError, MissionForm } from "@/registry/syncai/ui/form";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2906:8500 — Form（2906:9616）：state=Create、Errors、Server error。 */

type C = HTMLElement | null;

function PortalHost({ children }: { children: (container: C) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      {children(container)}
      <div ref={setContainer} />
    </>
  );
}

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

const SECTIONS = [
  {
    title: "01. Create",
    code: `<MissionForm onSave={(values) => api.createMission(values)} />`,
    footer: "第一次送出前不檢查；送出被擋下時焦點移到第一個有錯的欄位，之後每改一次就重新檢查，改對了錯誤立刻消失。",
    demo: (c: C) => <MissionForm container={c} onSave={wait} />,
  },
  {
    title: "02. Server errors",
    code: `throw new FormError("This mission could not be saved.", { name: "A mission with this name already exists." });`,
    footer: "伺服器擋下時，整體的原因放在欄位上方，指名欄位的錯誤放回那個欄位底下，焦點同樣移過去。",
    demo: (c: C) => (
      <MissionForm
        container={c}
        defaultValues={{ name: "North gate patrol", robot: "atlas" }}
        onSave={async () => {
          await wait();
          throw new FormError("This mission could not be saved.", { name: "A mission with this name already exists." });
        }}
      />
    ),
  },
  {
    title: "03. Choices",
    code: `const [values, setValues] = useState({ …, repeat: "" });`,
    footer: "下拉選單和單選卡片的錯誤跟文字欄位一樣顯示在底下，焦點會落在第一張卡片上。",
    demo: (c: C) => <MissionForm container={c} defaultValues={{ name: "Dock sweep", repeat: "" }} onSave={wait} />,
  },
  {
    title: "04. Edit",
    code: `<MissionForm mode="edit" defaultValues={mission} onSave={save} />`,
    footer: "編輯時沒有改動就不能送出，存好之後顯示 Saved，按鈕回到停用，直到下一次改動。",
    demo: (c: C) => (
      <MissionForm
        container={c}
        mode="edit"
        defaultValues={{ name: "North gate patrol", robot: "beacon", repeat: "weekdays", notes: "Skip the loading bay after 18:00." }}
        onSave={wait}
      />
    ),
  },
];

export default function FormPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Form</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Form 是一份可以直接複製改寫的表單，送出時檢查每個欄位並把焦點移到第一個錯誤，伺服器擋下的原因也會顯示在對應的位置。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>
                <PortalHost>{s.demo}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark>
                <PortalHost>{s.demo}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["MissionForm"]} />
      </Reveal>
    </div>
  );
}
