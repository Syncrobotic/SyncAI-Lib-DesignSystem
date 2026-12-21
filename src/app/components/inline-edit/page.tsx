"use client";

import { useState } from "react";
import { InlineEdit } from "@/registry/syncai/ui/inline-edit";
import { Card, CardDescription, CardHeader } from "@/registry/syncai/ui/card";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 先在 code 做，再畫回 Figma 元件庫（Inline Edit 頁，2888:102）。平常就是文字本身，hover 才有底色，點開換成同樣大小的 Input 或 Textarea。 */

function Title() {
  const [name, setName] = useState("Patrol route A");
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-1 font-sans">
      <span className="text-[12px]/4 text-(--text-tertiary)">Warehouse B · night shift</span>
      <InlineEdit value={name} onChange={setName} label="Rename dataset" maxLength={60} className="text-[24px]/8 font-bold" />
    </div>
  );
}

function CardTitleDemo() {
  const [name, setName] = useState("Dock camera 2");
  return (
    <Card className="w-full max-w-[320px]">
      <CardHeader>
        <InlineEdit value={name} onChange={setName} label="Rename camera" maxLength={40} className="font-sans text-lg/[1.2] font-bold text-(--cd-title)" />
        <CardDescription>Online · last frame 2 s ago</CardDescription>
      </CardHeader>
    </Card>
  );
}

function Note({ initial }: { initial: string }) {
  const [note, setNote] = useState(initial);
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-2 font-sans">
      <span className="text-[14px]/5 font-medium text-(--text-secondary)">Handover note</span>
      <InlineEdit
        multiline
        maxRows={4}
        value={note}
        onChange={setNote}
        label="Edit handover note"
        placeholder="Add a note for the next shift"
        className="text-[14px]/6"
      />
    </div>
  );
}

const LONG_NOTE =
  "Lift 2 stalls on floor 4 after 22:00, so send patrol dogs by the east stairs.\nDock door 3 sticks; push it shut by hand.\nBattery swap at 02:00 for Patrol dog 07.\nNorth gate camera fogs up before dawn.";

export default function InlineEditPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Inline Edit</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Inline Edit 平常看起來就是一段文字，點一下或按 Enter、F2 就在原處變成同樣大小的輸入框，按 Enter 或離開就存，按 Esc 放回原本的文字，適合標題、名稱和備註這種偶爾才改的內容。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Title"
            code={`const [name, setName] = useState("Patrol route A");

<InlineEdit value={name} onChange={setName} label="Rename dataset" className="text-[24px]/8 font-bold" />`}
            codeFooter="字級用 className 給，跟原本的文字一樣，打開的輸入框才會同樣大小。label 是輸入框的名稱，也是平常狀態的補充說明；空白或沒改就不會呼叫 onChange，名稱不合規定時在 onChange 裡擋下並用 Toast 說原因。"
          >
            <PreviewPanel>
              <Title />
            </PreviewPanel>
            <PreviewPanel dark>
              <Title />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Card title"
            code={`<CardHeader>
  <InlineEdit value={name} onChange={setName} label="Rename camera" className="text-lg/[1.2] font-bold" />
  <CardDescription>…</CardDescription>
</CardHeader>`}
            codeFooter="放在卡片標題的位置，字級照 CardTitle。hover 的底色上下各多 4，可以點的範圍不管字多小都有 44 高。"
          >
            <PreviewPanel>
              <CardTitleDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <CardTitleDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Multiline"
            code={`<InlineEdit multiline maxRows={4} value={note} onChange={setNote} label="Edit handover note" />`}
            codeFooter="multiline 時 Enter 是換行，Ctrl 或 ⌘ 加 Enter、離開才存。輸入框跟著內容長高，超過 maxRows 就在裡面捲；平常狀態也只顯示 maxRows 行，多的用刪節號收起來。"
          >
            <PreviewPanel>
              <Note initial={LONG_NOTE} />
            </PreviewPanel>
            <PreviewPanel dark>
              <Note initial={LONG_NOTE} />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Multiline empty"
            code={`<InlineEdit multiline value="" onChange={setNote} label="Edit handover note" placeholder="Add a note for the next shift" />`}
            codeFooter="沒有內容時顯示淡色的 placeholder。multiline 可以存成空白，備註清掉是合理的；單行的名稱不行。"
          >
            <PreviewPanel>
              <Note initial="" />
            </PreviewPanel>
            <PreviewPanel dark>
              <Note initial="" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["InlineEdit"]} />
      </Reveal>
    </div>
  );
}
