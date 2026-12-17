"use client";

import { useState } from "react";
import { ScopePicker, type ScopeOption, type ScopePickerLabels } from "@/registry/syncai/ui/scope-picker";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2916:2 — Scope Picker（2916:483），從程式碼畫回 Figma；列用 Checkbox 與 Code，全部或部分用 Radio 卡片。 */

const SCOPES: ScopeOption[] = [
  { value: "devices:read", label: "Read devices", description: "Each device's record and its last report." },
  { value: "devices:write", label: "Change devices", description: "Approve, rename and remove devices." },
  { value: "webhooks:read", label: "Read webhooks" },
  { value: "webhooks:write", label: "Change webhooks" },
  { value: "members:manage", label: "Manage people" },
];
const HELD = ["devices:read", "devices:write", "webhooks:read", "webhooks:write"];
const RESOURCES = { devices: "Devices", webhooks: "Webhooks", members: "Members" };

const SCOPES_ZH: ScopeOption[] = [
  { value: "devices:read", label: "讀取裝置", description: "每台裝置的資料與最後一次回報。" },
  { value: "devices:write", label: "變更裝置", description: "核准、改名與移除裝置。" },
  { value: "webhooks:read", label: "讀取 Webhook" },
  { value: "webhooks:write", label: "變更 Webhook" },
  { value: "members:manage", label: "管理成員" },
];
const RESOURCES_ZH = { devices: "裝置", webhooks: "Webhook", members: "成員" };
const LABELS_ZH: Partial<ScopePickerLabels> = {
  all: "全部，包含之後新增的",
  allDescription: "之後新增的權限也一併授予。",
  some: "只有這些",
  someDescription: "固定清單，之後新增的不會授予。",
  notAllowed: "你自己沒有這項權限，所以不能授予。",
  selected: (_count, formatted) => `已選 ${formatted} 項權限`,
};

function Demo({ initial, allowAll, zh }: { initial: string[] | null; allowAll?: boolean; zh?: boolean }) {
  const [value, setValue] = useState(initial);
  return (
    <ScopePicker
      legend={zh ? "可以做什麼" : "What it may do"}
      hint={zh ? "金鑰的權限不會比你多。" : "A key never holds more than you do."}
      scopes={zh ? SCOPES_ZH : SCOPES}
      allowedScopes={HELD}
      allowAll={allowAll}
      value={value}
      onValueChange={setValue}
      resourceLabels={zh ? RESOURCES_ZH : RESOURCES}
      locale={zh ? "zh-TW" : undefined}
      labels={zh ? LABELS_ZH : undefined}
      className="w-full max-w-[440px]"
    />
  );
}

const SECTIONS = [
  {
    title: "01. Bounded",
    code: `<ScopePicker\n  legend="What it may do"\n  scopes={scopes}\n  allowedScopes={viewer.scopes}\n  resourceLabels={{ devices: "Devices", webhooks: "Webhooks", members: "Members" }}\n  value={value}\n  onValueChange={setValue}\n/>`,
    footer: "權限照冒號前的資源分組；自己沒有的權限照樣列出來但不能勾，原因寫在下面，群組的勾選框只管能授予的那幾項。",
    demo: () => <Demo initial={["devices:read"]} />,
  },
  {
    title: "02. Allow all",
    code: `<ScopePicker allowAll value={null} … />`,
    footer: "null 是全部，連之後新增的權限也算在內，只在伺服器真的這樣存的時候才用；選只有這些，清單才展開。",
    demo: () => <Demo initial={null} allowAll />,
  },
  {
    title: "03. Zh tw",
    code: `<ScopePicker locale="zh-TW" labels={{ selected: (n, formatted) => \`已選 \${formatted} 項權限\`, … }} … />`,
    footer: "所有文字都從 labels 換掉，數字照 locale 格式化。",
    demo: () => <Demo initial={["devices:read", "webhooks:read"]} zh />,
  },
];

export default function ScopePickerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Scope Picker
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Scope Picker 依資源分組列出可以授予的權限，自己沒有的權限只列出原因而不能勾選。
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
        <PropsTable of={["ScopePicker"]} />
      </Reveal>
    </div>
  );
}
