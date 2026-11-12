import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, Info, Settings } from "lucide-react";

import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

/* ---------------------------------------------------------------------------
 * Tooltip 補一句話，說明旁邊那個東西是什麼。
 *
 * 它不能放必要的資訊。觸控裝置上沒有滑鼠停留這回事，鍵盤使用者也要先聚焦才看得
 * 到 —— 只有在提示裡出現過的規則，等於有一半的人沒讀到。
 *
 * 只有圖示的按鈕仍然要 `aria-label`。提示框是給看得到的人補一眼，不是替代可及名
 * 稱 —— 兩者都要有。
 *
 * `TooltipProvider` 管延遲：一排圖示按鈕共用一個 provider 時，第一顆等
 * `delayDuration`，接著滑過去的其他顆會立刻出現。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "反饋/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。滑過去或用 tab 聚焦都會出現。 */
export const Playground: Story = {
  render: (args) => (
    <Tooltip {...args}>
      <TooltipTrigger asChild>
        <Button variant="secondary">滑過來看看</Button>
      </TooltipTrigger>
      <TooltipContent>每五分鐘檢查一次佇列</TooltipContent>
    </Tooltip>
  ),
};

/** 四個方向。版面邊緣放不下時 Radix 會自己翻到另一邊。 */
export const Sides: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-4">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Tooltip key={side} open>
          <TooltipTrigger asChild>
            <Button variant="secondary">{side}</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>{side}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
};

/** 加一個小箭頭指回觸發器。一排提示同時出現時，箭頭才分得出誰是誰的。 */
export const WithArrow: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Tooltip open>
      <TooltipTrigger asChild>
        <Button variant="secondary">有箭頭</Button>
      </TooltipTrigger>
      <TooltipContent showArrow>指回按鈕</TooltipContent>
    </Tooltip>
  ),
};

/**
 * 只有圖示的按鈕 —— 這是提示框最常見的用途。注意 `aria-label` 還是要寫：提示框
 * 是給看得到的人補一眼，不是可及名稱。
 */
export const IconButtons: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-2">
      {[
        { icon: Bell, label: "通知" },
        { icon: Settings, label: "設定" },
        { icon: Info, label: "關於" },
      ].map(({ icon: Icon, label }) => (
        <Tooltip key={label}>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={label}>
              <Icon aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
};

/** 被截斷的文字補完整內容。一句話以內 —— 更長的東西該用 Popover。 */
export const OnTruncatedText: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="block w-48 truncate font-sans text-sm">
          ghcr.io/robotic-sync/inference-api:2.4.0-rc3
        </span>
      </TooltipTrigger>
      <TooltipContent>ghcr.io/robotic-sync/inference-api:2.4.0-rc3</TooltipContent>
    </Tooltip>
  ),
};
