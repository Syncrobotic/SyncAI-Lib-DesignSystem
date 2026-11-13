import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperItem,
  StepperTitle,
  type StepperStatus,
} from "./stepper";

/* ---------------------------------------------------------------------------
 * Stepper 是一條有順序的流程：第幾步、走到哪了、哪一步出錯。它跟 Timeline 的差
 * 別是「還沒發生的事」—— 時間軸記錄已經發生的，步驟條預告接下來要做什麼。
 *
 * `status` 是進度，`selected` 是「現在在看哪一步」，兩個是分開的。使用者可以回
 * 頭看第一步而不把進度倒退回去 —— 合在一起的話，點回去看一眼就等於放棄已經填好
 * 的後面幾步。
 *
 * 給了 `onClick` 的那一步才會變成真的按鈕，可以聚焦、可以用鍵盤跳。
 * ------------------------------------------------------------------------- */

const STEPS = [
  { title: "選擇方案", description: "Enterprise" },
  { title: "設定區域", description: "Asia/Taipei" },
  { title: "連接資料庫", description: "尚未設定" },
  { title: "完成", description: "" },
];

const meta = {
  title: "導航/Stepper",
  component: Stepper,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    labelPlacement: {
      control: "inline-radio",
      options: ["beside", "below"],
      description: "橫式流程中標籤在節點旁邊或下面。標籤長的時候放下面才不會把整條撐開。",
    },
  },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

const statusOf = (index: number, current: number): StepperStatus =>
  index < current ? "completed" : index === current ? "current" : "upcoming";

/** 預設型態：走到第三步。 */
export const Playground: Story = {
  render: (args) => (
    <Stepper {...args} className="w-[40rem]">
      {STEPS.map((step, index) => (
        <StepperItem key={step.title} step={index + 1} status={statusOf(index, 2)}>
          <StepperContent>
            <StepperTitle>{step.title}</StepperTitle>
            {step.description ? <StepperDescription>{step.description}</StepperDescription> : null}
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  ),
};

/* ----------------------------- 狀態 ----------------------------- */

/** 四種狀態。completed 與 error 畫的是圖示，不是數字。 */
export const Statuses: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stepper className="w-[40rem]">
      {(["completed", "current", "upcoming", "error"] as const).map((status, index) => (
        <StepperItem key={status} step={index + 1} status={status}>
          <StepperContent>
            <StepperTitle>{status}</StepperTitle>
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  ),
};

/** 某一步失敗時，它後面的仍然是 upcoming —— 那些步驟還沒發生過。 */
export const Failed: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stepper className="w-[40rem]">
      <StepperItem step={1} status="completed">
        <StepperContent>
          <StepperTitle>選擇方案</StepperTitle>
        </StepperContent>
      </StepperItem>
      <StepperItem step={2} status="error">
        <StepperContent>
          <StepperTitle>設定區域</StepperTitle>
          <StepperDescription>這個區域目前額滿</StepperDescription>
        </StepperContent>
      </StepperItem>
      <StepperItem step={3} status="upcoming">
        <StepperContent>
          <StepperTitle>連接資料庫</StepperTitle>
        </StepperContent>
      </StepperItem>
    </Stepper>
  ),
};

/* ----------------------------- 版型 ----------------------------- */

/** 直式。步驟多、或每一步都有說明文字時用這個，橫式會擠成一團。 */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <Stepper {...args} className="w-80">
      {STEPS.map((step, index) => (
        <StepperItem key={step.title} step={index + 1} status={statusOf(index, 1)}>
          <StepperContent>
            <StepperTitle>{step.title}</StepperTitle>
            {step.description ? <StepperDescription>{step.description}</StepperDescription> : null}
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  ),
};

/** 標籤放在節點下面。標題長的時候這樣排，整條的寬度才不會被字撐開。 */
export const LabelBelow: Story = {
  args: { labelPlacement: "below" },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <Stepper {...args} className="w-[40rem]">
      {STEPS.map((step, index) => (
        <StepperItem key={step.title} step={index + 1} status={statusOf(index, 2)}>
          <StepperContent>
            <StepperTitle>{step.title}</StepperTitle>
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  ),
};

/* ----------------------------- 可以點 ----------------------------- */

/**
 * 可以回頭看已經完成的步驟。注意進度（`status`）沒有跟著倒退 —— 回去看第一步不
 * 代表要重做，`selected` 只是「現在在看哪一步」。
 */
export const Navigable: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const progress = 2;
    const [looking, setLooking] = React.useState(2);

    return (
      <div className="flex flex-col gap-6">
        <Stepper className="w-[40rem]">
          {STEPS.map((step, index) => (
            <StepperItem
              key={step.title}
              step={index + 1}
              status={statusOf(index, progress)}
              // completed 的節點畫的是打勾不是數字，所以名字要自己給。
              indicatorLabel={`第 ${index + 1} 步：${step.title}`}
              selected={looking === index}
              disabled={index > progress}
              onClick={() => setLooking(index)}
            >
              <StepperContent>
                <StepperTitle>{step.title}</StepperTitle>
              </StepperContent>
            </StepperItem>
          ))}
        </Stepper>
        <p className="font-sans text-sm text-(--text-secondary)">
          目前進度停在第 {progress + 1} 步，正在看第 {looking + 1} 步。
        </p>
      </div>
    );
  },
};
