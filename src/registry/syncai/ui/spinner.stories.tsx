import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "./button";
import { Spinner } from "./spinner";

/* ---------------------------------------------------------------------------
 * Spinner 是一圈轉個不停的環，表示「正在做，但不知道還要多久」。知道進度的時候
 * 要用 Progress —— 一個轉圈的環，使用者等三秒跟等三分鐘看到的是同一件事。
 *
 * 三個會混淆的鄰居：Skeleton 是在等一塊內容（而且保留它的形狀），LoadingOverlay
 * 會擋住整個畫面，這個是最小的那一個，用在按鈕裡、一列旁邊、一張卡的角落。
 *
 * 它是 `role="status"`，所以會被念出來。環本身 aria-hidden，名稱由 `label` 或
 * `aria-label` 給 —— 兩個都沒有時預設是 "Loading"。
 *
 * 注意：這個元件會隨 registry 發布，但文件站目前沒有它的頁 —— 它不在
 * component-pages.ts 的四十四個裡面。沙箱是現在唯一看得到它的地方。
 * ------------------------------------------------------------------------- */

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
const TONES = ["primary", "muted", "success", "warning", "error", "info"] as const;

const meta = {
  title: "基礎元素/Spinner",
  component: Spinner,
  tags: ["autodocs"],
  argTypes: {
    size: { control: "inline-radio", options: SIZES },
    tone: {
      control: "inline-radio",
      options: [...TONES, "current", "on-brand"],
      description: "顏色吃 currentColor，所以 `current` 會跟著周圍的文字顏色走。",
    },
    label: { control: "text", description: "看得見的說明文字。給了它就不必再給 aria-label。" },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。 */
export const Playground: Story = {};

/* ----------------------------- 尺寸與顏色 ----------------------------- */

/** 五個尺寸，線寬跟著等比例變 —— 不是把同一個環縮放，那樣細線會糊掉。 */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-end gap-6">
      {SIZES.map((size) => (
        <Spinner key={size} size={size} aria-label={size} />
      ))}
    </div>
  ),
};

export const Tones: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      {TONES.map((tone) => (
        <Spinner key={tone} tone={tone} aria-label={tone} />
      ))}
    </div>
  ),
};

/**
 * `tone="current"` 跟著周圍的文字顏色走。放進一塊已經有顏色的區域時用這個，不
 * 必再指定一次顏色。
 */
export const InheritsColor: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <span className="flex items-center gap-2 text-(--semantic-error)">
        <Spinner tone="current" size="sm" aria-label="正在重試" />
        正在重試
      </span>
      <span className="flex items-center gap-2 text-(--text-secondary)">
        <Spinner tone="current" size="sm" aria-label="正在同步" />
        正在同步
      </span>
    </div>
  ),
};

/* ----------------------------- 用法 ----------------------------- */

/** 有說明文字時，名稱由文字本身承擔，不必再給 `aria-label`。 */
export const WithLabel: Story = {
  args: { label: "正在上傳…" },
};

/**
 * 放進按鈕裡。Button 自己有 `loading`，那個是常見作法；這一則是另一種情況 ——
 * 按鈕沒有進入 loading 狀態，只是旁邊有一件背景的事還在跑。
 */
export const InsideButton: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-3">
      <Button loading>Button 自己的 loading</Button>
      <Button variant="secondary">
        <Spinner size="sm" tone="current" aria-label="同步中" />
        背景同步中
      </Button>
    </div>
  ),
};

/** 一塊內容還在等。這種情況多半該換成 Skeleton —— 它保留了版面的形狀。 */
export const InPlace: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex h-40 w-80 items-center justify-center rounded-xl border border-(--card-hairline) bg-(--bg-surface)">
      <Spinner size="lg" label="讀取部署紀錄…" />
    </div>
  ),
};
