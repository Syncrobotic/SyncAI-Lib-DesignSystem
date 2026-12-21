"use client";

import { useState } from "react";
import { Button } from "@/registry/syncai/ui/button";
import { Questionnaire, type Answers, type Question } from "@/registry/syncai/ui/questionnaire";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2911:34 — Questionnaire（2911:579），從程式碼畫回 Figma；選項用 Choice Field，量表用 Toggle Group。 */

const PATROL: Question[] = [
  {
    id: "area",
    type: "single",
    title: "Which area are you patrolling?",
    required: true,
    options: [
      { value: "north", label: "North gate" },
      { value: "hall", label: "Hall B" },
      { value: "perimeter", label: "Perimeter", description: "Outdoor, 2.4 km" },
    ],
  },
  {
    id: "checks",
    type: "multiple",
    title: "Which checks did you finish?",
    required: true,
    options: [
      { value: "doors", label: "Doors locked" },
      { value: "lights", label: "Lights on" },
      { value: "cameras", label: "Cameras online" },
    ],
  },
  { id: "route", type: "scale", title: "How clear was the route?", minLabel: "Blocked", maxLabel: "Clear" },
  { id: "notes", type: "text", title: "Anything to hand over?", description: "Optional.", placeholder: "Left the loading bay open for the 18:00 delivery." },
];

const FEEDBACK: Question[] = [
  {
    id: "recommend",
    type: "scale",
    title: "How likely are you to recommend the patrol app to a colleague?",
    min: 0,
    max: 10,
    minLabel: "Not likely",
    maxLabel: "Very likely",
    required: true,
  },
  { id: "better", type: "text", title: "What would make it better?", placeholder: "One thing is enough." },
];

const INCIDENT: Question[] = [
  {
    id: "what",
    type: "single",
    title: "What happened?",
    required: true,
    options: [
      { value: "fall", label: "A fall", description: "The robot tipped or lost its footing." },
      { value: "collision", label: "A collision", description: "It touched a person, a wall or a vehicle." },
      { value: "blocked", label: "A blocked path", description: "It stopped and could not route round." },
    ],
  },
  {
    id: "sensors",
    type: "multiple",
    title: "Which sensors flagged it?",
    max: 2,
    options: [
      { value: "lidar", label: "Lidar" },
      { value: "camera", label: "Camera" },
      { value: "bumper", label: "Bumper" },
      { value: "imu", label: "IMU" },
    ],
  },
  { id: "story", type: "text", title: "Describe what you saw", required: true, placeholder: "Where, when and what came after." },
];

/** 送出之後換成一行確認，按「再填一次」回到開頭。 */
function Demo(props: { questions: Question[]; mode?: "paged" | "list"; review?: boolean }) {
  const [sent, setSent] = useState<Answers | null>(null);
  const [round, setRound] = useState(0);
  if (sent) {
    return (
      <div role="status" className="flex flex-col items-start gap-3 font-sans text-[14px] text-(--text-primary)">
        Answers sent, {Object.values(sent).filter((v) => v !== undefined && v !== "").length} of {props.questions.length} answered.
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setSent(null);
            setRound(round + 1);
          }}
        >
          Start again
        </Button>
      </div>
    );
  }
  return <Questionnaire key={round} {...props} onSubmit={setSent} />;
}

const SECTIONS = [
  {
    title: "01. Paged",
    code: `<Questionnaire questions={questions} onSubmit={send} />`,
    footer: "一頁一題，上面是第幾題和百分比；必填的題目沒答就按不過 Next，訊息出現在題目底下，焦點回到那一題。",
    demo: () => <Demo questions={PATROL} />,
  },
  {
    title: "02. With review",
    code: `<Questionnaire questions={questions} review onSubmit={send} />`,
    footer: "最後多一頁列出每一題的答案，旁邊的 Edit 直接跳回那一題，改完再一路 Next 回到這一頁送出。",
    demo: () => <Demo questions={PATROL} review />,
  },
  {
    title: "03. List",
    code: `<Questionnaire mode="list" questions={questions} onSubmit={send} />`,
    footer: "所有題目放在同一份表單，適合需要前後對照的情況；送出時一次標出所有沒答的必填題，焦點落在第一題。",
    demo: () => <Demo questions={PATROL} mode="list" />,
  },
  {
    title: "04. Feedback",
    code: `{ type: "scale", min: 0, max: 10, minLabel: "Not likely", maxLabel: "Very likely" }`,
    footer: "0 到 10 的量表在手機上折成每列六格，每一格都有 44 的點擊範圍，左右鍵可以移動。",
    demo: () => <Demo questions={FEEDBACK} mode="list" />,
  },
  {
    title: "05. Incident",
    code: `{ type: "multiple", max: 2, … }`,
    footer: "多選題設了 max 時，選滿之後其餘選項會停用，題目下方寫著最多可以選幾個。",
    demo: () => <Demo questions={INCIDENT} review />,
  },
];

export default function QuestionnairePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Questionnaire</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Questionnaire 是一組簡短的問題，可以一頁一題或全部放在同一份表單，支援單選、多選、量表和文字，並在送出前檢查必填和讓人回頭確認答案。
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
        <PropsTable of={["Questionnaire", "QuestionField"]} />
      </Reveal>
    </div>
  );
}
