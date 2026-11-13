import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CircularProgress, Progress } from "./progress";

/* ---------------------------------------------------------------------------
 * Progress 回答「還要多久」。答得出百分比就給數字，答不出來就給 `value={null}`
 * —— 那是不定長度的狀態，條子會自己跑，而不是停在某個假的進度上。
 *
 * 同一支檔案也有 CircularProgress，用在儀表板那種「一個數字加一圈」的地方。它
 * 的讀數只有 lg 才真的讀得清楚，sm 的圈太小，數字塞不下。
 * ------------------------------------------------------------------------- */

const STATUSES = ["default", "success", "warning", "error"] as const;

const meta = {
  title: "資料展示/Progress",
  component: Progress,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  /* 每一個進度條都要有名字 —— 元件把命名交給呼叫端（跟 Slider 一樣），
     所以沒給的話 axe 會判 aria-progressbar-name。 */
  args: { value: 60, "aria-label": "上傳進度" },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 }, description: "給 null 就是不定長度。" },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    status: {
      control: "inline-radio",
      options: STATUSES,
      description: "default 是品牌漸層，其餘三個是單色的語意填滿。",
    },
    glow: { control: "boolean", description: "填滿的部分加一圈外暈，給「正在進行」的強調用。" },
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。拉 value 看填滿跟著走。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-80">
      <Progress {...args} />
    </div>
  ),
};

/* ----------------------------- 尺寸與語意 ----------------------------- */

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Progress key={size} size={size} value={60} aria-label={`上傳進度（${size}）`} />
      ))}
    </div>
  ),
};

/** 語意色是平的單色，不是漸層 —— 失敗的那條不該看起來比成功的那條漂亮。 */
export const Statuses: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      {STATUSES.map((status) => (
        <div key={status} className="flex flex-col gap-1">
          <span className="font-sans text-xs text-(--text-secondary)">{status}</span>
          <Progress status={status} value={60} aria-label={`上傳進度（${status}）`} />
        </div>
      ))}
    </div>
  ),
};

/** 外暈給「正在進行」用。四條都加就等於沒加。 */
export const Glow: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Progress value={45} glow aria-label="正在部署" />
    </div>
  ),
};

/**
 * 不定長度：進度未知時給 `null`，而不是停在 0 或假裝在 10%。使用者會依照進度條
 * 估計剩餘時間，給一個編出來的數字比什麼都不給更糟。
 */
export const Indeterminate: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Progress value={null} aria-label="正在處理" />
    </div>
  ),
};

/* ----------------------------- 圓形 ----------------------------- */

export const Circular: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-end gap-8">
      {(["sm", "md", "lg"] as const).map((size) => (
        <CircularProgress key={size} size={size} value={72} aria-label={`使用率（${size}）`} />
      ))}
    </div>
  ),
};

/** 讀數只有 lg 放得下。`caption` 再補一行說明那個數字是什麼。 */
export const CircularWithLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-end gap-8">
      <CircularProgress size="lg" value={72} showLabel aria-label="使用率" />
      <CircularProgress size="lg" value={92} status="warning" showLabel caption="使用率" aria-label="使用率" />
    </div>
  ),
};
