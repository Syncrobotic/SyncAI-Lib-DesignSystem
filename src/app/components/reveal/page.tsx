"use client";

import * as React from "react";

import { AnimatedHeight, Reveal as RevealPart } from "@/registry/syncai/ui/reveal";
import { Button } from "@/registry/syncai/ui/button";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2872:421 — Reveal（2872:557）與 Animated Height（2872:558）。收合用 grid 的 0fr／1fr，跟 Sidebar 的子選單同一個做法。 */

function SaveError() {
  const [failed, setFailed] = React.useState(false);
  return (
    <div className="flex w-full max-w-[320px] flex-col">
      <Button className="self-start" onClick={() => setFailed((value) => !value)}>
        Save
      </Button>
      <RevealPart open={failed}>
        <p role="alert" className="pt-2 font-sans text-[12px]/4 text-[color:var(--in-required-fg)]">
          Couldn&apos;t reach the robot. Check its connection and try again.
        </p>
      </RevealPart>
      <p className="pt-4 font-sans text-[14px]/5 text-(--text-secondary)">This line moves down and back smoothly.</p>
    </div>
  );
}

const ROBOTS = ["Patrol dog 01", "Patrol dog 02", "Courier 01", "Courier 02", "Inspector 01", "Inspector 02", "Dock 01"];

function RobotList() {
  const [all, setAll] = React.useState(false);
  const shown = all ? ROBOTS : ROBOTS.slice(0, 3);
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      <AnimatedHeight>
        <ul className="flex flex-col gap-1 font-sans text-[14px]/5 text-(--text-primary)">
          {shown.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </AnimatedHeight>
      <Button variant="link" className="self-start" onClick={() => setAll((value) => !value)}>
        {all ? "Show fewer" : `Show all ${ROBOTS.length}`}
      </Button>
    </div>
  );
}

export default function RevealPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Reveal</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Reveal 讓頁面裡新出現的段落從零高度慢慢展開，關上時再收回去，底下的內容跟著平順地移動而不會突然跳位，內容在原地變高變矮時則用 AnimatedHeight
            包住。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Error"
            code={`<Button onClick={save}>Save</Button>
<Reveal open={Boolean(error)}>
  <p role="alert" className="pt-2 text-xs">{error}</p>
</Reveal>`}
            codeFooter="間距寫在 children 裡的 pt-2，關起來時才完全不佔位置。錯誤清成 null 時，收合的那段時間仍然畫著原本的文字。"
          >
            <PreviewPanel>
              <SaveError />
            </PreviewPanel>
            <PreviewPanel dark>
              <SaveError />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Animated height"
            code={`<AnimatedHeight>
  <ul>{shown.map((name) => <li key={name}>{name}</li>)}</ul>
</AnimatedHeight>
<Button variant="link" onClick={toggle}>Show all 7</Button>`}
            codeFooter="AnimatedHeight 量內容的高度，框從舊高度移到新高度。開啟減少動態效果時直接跳到新高度。"
          >
            <PreviewPanel>
              <RobotList />
            </PreviewPanel>
            <PreviewPanel dark>
              <RobotList />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Reveal", "AnimatedHeight"]} />
      </Reveal>
    </div>
  );
}
