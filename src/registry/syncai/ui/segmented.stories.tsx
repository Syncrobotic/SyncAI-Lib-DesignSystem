import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Segmented } from "./segmented";

/* ---------------------------------------------------------------------------
 * Segmented 是一條軌上的幾個選項，一次只能選一個。它跟 Tabs 的差別在於**選完之
 * 後發生什麼事**：分頁換的是一整塊內容，這個換的是同一塊內容的呈現方式 —— 時間
 * 範圍、排序方向、檢視密度。
 *
 * 選項要短而且數量固定。它的寬度由內容撐開，所以長短差很多的標籤會讓整條軌看起
 * 來歪掉；超過四五個就該換成 Select。
 *
 * 鍵盤行為比照 radio group：左右（上下）移動選取，跳過停用的，而且兩端會繞回
 * 去。所以它不是「幾顆排在一起的按鈕」，Tab 鍵只會停在整條軌上一次。
 *
 * 注意：這個元件會隨 registry 發布，但文件站目前沒有它的頁 —— 它不在
 * component-pages.ts 的四十四個裡面。沙箱是現在唯一看得到它的地方。
 * ------------------------------------------------------------------------- */

const RANGES = [
  { value: "24h", label: "24H" },
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
];

const meta = {
  title: "表單輸入/Segmented",
  component: Segmented,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { options: RANGES },
  argTypes: {
    options: { control: false },
    value: { control: false },
    defaultValue: { control: "text" },
  },
} satisfies Meta<typeof Segmented>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。沒給 `defaultValue` 時，選的是第一個沒有停用的選項。 */
export const Playground: Story = {};

/* ----------------------------- 用法 ----------------------------- */

/** 時間範圍是最典型的用途：換的是同一張圖表的尺度，不是換一塊內容。 */
export const TimeRange: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [range, setRange] = React.useState("7d");

    return (
      <div className="flex flex-col gap-4">
        <Segmented options={RANGES} value={range} onValueChange={setRange} />
        <p className="font-sans text-sm text-(--text-secondary)">
          目前顯示最近 {range === "24h" ? "24 小時" : range === "7d" ? "7 天" : "30 天"} 的資料。
        </p>
      </div>
    );
  },
};

/** 兩個選項是它最小的有意義長度 —— 只有一個的話不需要讓人選。 */
export const TwoOptions: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Segmented
      options={[
        { value: "list", label: "清單" },
        { value: "grid", label: "格狀" },
      ]}
    />
  ),
};

/** 單一選項可以停用。鍵盤移動時會自己跳過它，不會停在一個按不下去的地方。 */
export const DisabledOption: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Segmented
      options={[
        { value: "day", label: "日" },
        { value: "week", label: "週" },
        { value: "month", label: "月", disabled: true },
      ]}
    />
  ),
};

/**
 * 受控。`value` 給了之後元件就不再自己記狀態 —— 這是把選取狀態放進網址或共用狀
 * 態時要用的接法。
 */
export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [value, setValue] = React.useState("asc");

    return (
      <div className="flex items-center gap-4">
        <Segmented
          options={[
            { value: "asc", label: "由小到大" },
            { value: "desc", label: "由大到小" },
          ]}
          value={value}
          onValueChange={setValue}
        />
        <button
          type="button"
          className="font-sans text-sm text-(--brand-active) underline"
          onClick={() => setValue(value === "asc" ? "desc" : "asc")}
        >
          從外面換
        </button>
      </div>
    );
  },
};
