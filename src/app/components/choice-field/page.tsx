"use client";

import { useState } from "react";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { ChoiceField, FieldSet } from "@/registry/syncai/ui/choice-field";
import { RadioGroup, RadioGroupItem } from "@/registry/syncai/ui/radio-group";
import { Switch } from "@/registry/syncai/ui/switch";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2721:2 — Choice Field / Row（2721:295）與 Choice Field（2721:610）。 */

function Checkboxes() {
  const [on, setOn] = useState<Record<string, boolean>>({ patrolling: true });
  const rows = [
    { key: "patrolling", label: "Patrolling", count: 5 },
    { key: "docked", label: "Docked", count: 2 },
    { key: "offline", label: "Offline", count: 1, disabled: true },
  ];
  return (
    <FieldSet legend="Robot status" hint="Pick any. Counts update with other filters." className="w-full max-w-[400px]">
      {rows.map((row) => (
        <ChoiceField
          key={row.key}
          label={row.label}
          trailing={row.count}
          control={
            <Checkbox
              checked={!!on[row.key]}
              disabled={row.disabled}
              onCheckedChange={(v) => setOn((s) => ({ ...s, [row.key]: v === true }))}
            />
          }
        />
      ))}
    </FieldSet>
  );
}

function Radios() {
  const [speed, setSpeed] = useState("normal");
  return (
    <FieldSet legend="Patrol speed" hint="Applies to new missions." className="w-full max-w-[400px]">
      <RadioGroup value={speed} onValueChange={setSpeed} className="gap-2">
        <ChoiceField label="Slow" description="0.6 m/s · longest battery life" control={<RadioGroupItem value="slow" />} />
        <ChoiceField label="Normal" description="1.2 m/s · balanced battery use" control={<RadioGroupItem value="normal" />} />
        <ChoiceField label="Fast" description="1.8 m/s · shorter patrol time" control={<RadioGroupItem value="fast" />} />
      </RadioGroup>
    </FieldSet>
  );
}

function Switches() {
  const [on, setOn] = useState<Record<string, boolean>>({ estop: true, battery: true });
  const rows = [
    { key: "estop", label: "E-stop alerts", description: "Push and SMS when any robot stops" },
    { key: "battery", label: "Low battery", description: "When a robot drops below 20%" },
    { key: "summary", label: "Daily summary", description: "Email at 08:00" },
  ];
  return (
    <FieldSet legend="Notifications" hint="Changes apply immediately." className="w-full max-w-[400px]">
      {rows.map((row) => (
        <ChoiceField
          key={row.key}
          label={row.label}
          description={row.description}
          control={
            <Switch checked={!!on[row.key]} onCheckedChange={(v) => setOn((s) => ({ ...s, [row.key]: v }))} />
          }
        />
      ))}
    </FieldSet>
  );
}

export default function ChoiceFieldPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Choice Field</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Choice Field 把 Checkbox、Radio 或 Switch 連同標籤與說明做成一整列，點列上任何地方都會切換，再用 FieldSet
            把回答同一個問題的幾列收在一個標題下。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Checkboxes"
            code={`<FieldSet legend="Robot status" hint="Pick any.">
  <ChoiceField label="Patrolling" trailing={5} control={<Checkbox />} />
</FieldSet>`}
            codeFooter="可以複選的列沒有外框，滑過時才鋪底色；trailing 放這一項的筆數。"
          >
            <PreviewPanel>
              <Checkboxes />
            </PreviewPanel>
            <PreviewPanel dark>
              <Checkboxes />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Radios"
            code={`<RadioGroup value={speed} onValueChange={setSpeed} className="gap-2">
  <ChoiceField label="Normal" description="1.2 m/s" control={<RadioGroupItem value="normal" />} />
</RadioGroup>`}
            codeFooter="單選是卡片，選中的那張換上品牌色外框並加粗標籤。"
          >
            <PreviewPanel>
              <Radios />
            </PreviewPanel>
            <PreviewPanel dark>
              <Radios />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Switches"
            code={`<ChoiceField label="Daily summary" description="Email at 08:00" control={<Switch />} />`}
            codeFooter="Switch 按下就生效，所以控制項放在列尾。"
          >
            <PreviewPanel>
              <Switches />
            </PreviewPanel>
            <PreviewPanel dark>
              <Switches />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["ChoiceField", "FieldSet"]} />
      </Reveal>
    </div>
  );
}
