"use client";

import * as React from "react";
import { StepProgress, Stepper, StepperItem, StepperContent, StepperTitle } from "@/registry/syncai/ui/stepper";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------------------- 01. Horizontal ---------------------------------------------
 * 1032:11695 — four steps in a row with each label beside its node, the line
 * running from one label to the next node. Two are done, the third is in
 * progress and the fourth has not been reached. */

const STEPS = [
  { status: "completed" as const, step: 1, label: "基礎設定" },
  { status: "completed" as const, step: 2, label: "規則參數" },
  { status: "current" as const, step: "03", label: "生效排程" },
  { status: "upcoming" as const, step: "04", label: "總覽確認" },
];

/**
 * Progress and attention are two different things. `status` is how far the
 * flow has got — a finished step stays finished whether or not you are
 * looking at it — and what clicking changes is which step is *selected*,
 * which the matrix lists as an interaction beside hover and focus rather than
 * a state.
 *
 * Which steps answer at all is the matrix's own answer: Completed and Active
 * each carry all four interactions, Upcoming only Default. So everything up
 * to and including the step in progress can be selected, and only what lies
 * ahead takes no handler, leaving its node a div.
 */
function useStepFlow() {
  // Nothing is selected to begin with, which is how the file's own two
  // sections render: 1032:11695 and 1596:11888 both draw the step in progress
  // at var(--brand-syncrobotic), the Default fill, not the deeper one Selected takes. Starting
  // it selected put the exception on screen at rest and left the default fill
  // with nowhere to appear.
  const [selected, setSelected] = React.useState<number | null>(null);
  return STEPS.map((item, index) => ({
    ...item,
    selected: index === selected,
    onClick: item.status === "upcoming" ? undefined : () => setSelected(index),
  }));
}

function HorizontalDemo() {
  const steps = useStepFlow();
  return (
    <Stepper className="w-full">
      {steps.map((item) => (
        <StepperItem
          key={item.label}
          status={item.status}
          step={item.step}
          selected={item.selected}
          onClick={item.onClick}
        >
          <StepperContent>
            <StepperTitle>{item.label}</StepperTitle>
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  );
}

/* ---------------------------------------------- 02. Vertical ----------------------------------------------
 * 1596:11888 — the same four steps and the same row, but each item stacks:
 * the node with its label under it. "Vertical" names the item's own axis, not
 * the flow's, which is why the line still runs across. */

function StackedLabelDemo() {
  const steps = useStepFlow();
  return (
    <Stepper labelPlacement="below" className="w-full">
      {steps.map((item) => (
        <StepperItem
          key={item.label}
          status={item.status}
          step={item.step}
          selected={item.selected}
          onClick={item.onClick}
        >
          <StepperContent>
            <StepperTitle>{item.label}</StepperTitle>
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  );
}

/** 2436:185 — every step of the same four-step flow, as the file lays them out. */
function AppDemo() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      {STEPS.map((item, i) => (
        <StepProgress
          key={item.label}
          title={item.label}
          step={i + 1}
          total={STEPS.length}
          next={STEPS[i + 1] ? `下一步：${STEPS[i + 1].label}` : undefined}
        />
      ))}
    </div>
  );
}

/* --------------------------------------------------- Page --------------------------------------------------- */

export default function StepperPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Stepper</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Stepper
            用於引導使用者按照特定的順序完成多步驟任務，將大型表單或繁瑣流程切分為數個步驟階段，並提供清晰的進度反饋，與進度條不同，Stepper
            的重點在於節點與狀態的切換，通常扮演著流程控制與頁面切換的驅動核心。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Horizontal"
            code={`{/* 標籤在節點右側，線從標籤接到下一個節點 */}\n<Stepper>\n  <StepperItem status="completed" step={1}>\n    <StepperContent><StepperTitle>基礎設定</StepperTitle></StepperContent>\n  </StepperItem>\n  <StepperItem status="current" step="03">\n    <StepperContent><StepperTitle>生效排程</StepperTitle></StepperContent>\n  </StepperItem>\n  <StepperItem status="upcoming" step="04">\n    <StepperContent><StepperTitle>總覽確認</StepperTitle></StepperContent>\n  </StepperItem>\n</Stepper>`}
          >
            <PreviewPanel className="flex-col items-stretch sm:col-span-2">
              <HorizontalDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch sm:col-span-2">
              <HorizontalDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Vertical"
            code={`{/* 同一列，但每個項目自己是直的：節點在上、標籤在下 */}\n<Stepper labelPlacement="below">\n  <StepperItem status="completed" step={1}>\n    <StepperContent><StepperTitle>基礎設定</StepperTitle></StepperContent>\n  </StepperItem>\n  ...\n</Stepper>`}
          >
            <PreviewPanel className="flex-col items-stretch sm:col-span-2">
              <StackedLabelDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch sm:col-span-2">
              <StackedLabelDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. App"
            code={`{/* App 用的精簡版：標題、步驟計數、下一步提示，與每步一段的進度條 */}\n<StepProgress title="生效排程" step={3} total={4} next="下一步：總覽確認" />`}
          >
            <PreviewPanel className="flex-col items-stretch sm:col-span-2">
              <AppDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch sm:col-span-2">
              <AppDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Stepper", "StepperIndicator", "StepperConnector", "StepperItem", "StepProgress"]} />
      </Reveal>
    </div>
  );
}
