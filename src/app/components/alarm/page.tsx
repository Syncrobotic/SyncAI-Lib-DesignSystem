"use client";

import { useState } from "react";
import { Alarm, AlarmSeverityPill, type AlarmSeverity, type AlarmState } from "@/registry/syncai/ui/alarm";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2645:2 — Alarm（2645:435）與 Severity Pill（2668:56）。 */

const SAMPLES: Record<AlarmSeverity, { title: string; meta: string }> = {
  critical: { title: "E-stop triggered on 7F3A", meta: "Zone A · Dock 2" },
  warning: { title: "Battery below 15% on 2C91", meta: "Zone B · Aisle 14" },
  info: { title: "Lidar needs cleaning on 9D04", meta: "Zone C · Charging bay" },
};

const STATUS: Record<AlarmState, string | undefined> = {
  unacknowledged: undefined,
  cleared: "Cleared 14:40",
  acknowledged: "Acknowledged 14:35",
};

function StatesDemo() {
  return (
    <div className="flex w-full flex-col gap-2">
      {(["critical", "warning", "info"] as const).flatMap((severity) =>
        (["unacknowledged", "cleared", "acknowledged"] as const).map((state) => (
          <Alarm
            key={`${severity}-${state}`}
            severity={severity}
            state={state}
            time="14:32"
            {...SAMPLES[severity]}
            status={STATUS[state]}
            onAcknowledge={() => {}}
          />
        )),
      )}
    </div>
  );
}

function LiveDemo() {
  const [states, setStates] = useState<AlarmState[]>(["unacknowledged", "cleared", "unacknowledged"]);
  const severities = ["critical", "warning", "info"] as const;
  return (
    <div className="flex w-full flex-col gap-2">
      {severities.map((severity, i) => (
        <Alarm
          key={severity}
          severity={severity}
          state={states[i]}
          time="14:32"
          {...SAMPLES[severity]}
          status={states[i] === "acknowledged" ? "Acknowledged now" : STATUS[states[i]]}
          onAcknowledge={() => setStates((s) => s.map((x, j) => (j === i ? "acknowledged" : x)))}
        />
      ))}
    </div>
  );
}

function PillDemo() {
  return (
    <div className="flex items-center gap-3">
      <AlarmSeverityPill severity="critical" />
      <AlarmSeverityPill severity="warning" />
      <AlarmSeverityPill severity="info" />
    </div>
  );
}

export default function AlarmPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Alarm</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Alarm 是照 ISA-18.2 設計的警報列，用在警報清單與值班畫面：時間排最前面，左邊的直條告訴值班人員這筆警報處理到哪裡，嚴重度用標籤加文字表示，不只靠顏色。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. States"
            code={`<Alarm\n  severity="critical"\n  state="unacknowledged"\n  time="14:32"\n  title="E-stop triggered on 7F3A"\n  meta="Zone A · Dock 2"\n  onAcknowledge={acknowledge}\n/>\n\n<Alarm state="cleared" status="Cleared 14:40" … />\n<Alarm state="acknowledged" status="Acknowledged 14:35" … />`}
            codeFooter="直條：還沒確認是實線；狀況已解除但還沒確認是點線；確認後拿掉。還沒確認的標題是粗體、右邊有 Acknowledge；確認後標題變細、變灰，右邊改成確認時間。"
          >
            <PreviewPanel>
              <StatesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <StatesDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Acknowledge"
            code={`const [state, setState] = useState<AlarmState>("unacknowledged");\n\n<Alarm\n  state={state}\n  onAcknowledge={() => setState("acknowledged")}\n  …\n/>`}
            codeFooter="按下 Acknowledge 之後由呼叫端把 state 改成 acknowledged；元件不自己記狀態，因為確認要寫回伺服器。"
          >
            <PreviewPanel>
              <LiveDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <LiveDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Severity pill"
            code={`<AlarmSeverityPill severity="critical" />\n<AlarmSeverityPill severity="warning" />\n<AlarmSeverityPill severity="info" />`}
            codeFooter="高 24、全圓角、左右 12、Medium 12，淡色底配同色系的字。通知清單也用它；它不能點。"
          >
            <PreviewPanel>
              <PillDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <PillDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Alarm", "AlarmSeverityPill"]} />
      </Reveal>
    </div>
  );
}
