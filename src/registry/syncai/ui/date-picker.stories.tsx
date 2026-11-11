import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { DatePicker, DateRangePicker, type DateRange } from "./date-picker";
import { Field } from "./field";

/* ---------------------------------------------------------------------------
 * DatePicker 是一個欄位加一本日曆。同一支檔案也提供 DateRangePicker，選的是一段
 * 期間 —— 兩個月並排，選完第二個日期後停一下才收起來，讓使用者看清楚自己選到的
 * 區間，而不是在落下的瞬間畫面就消失。
 *
 * story 裡的日期都寫死。沙箱是會被截圖比對的，用 `new Date()` 的話，每天跑出來
 * 的畫面都不一樣，那種差異沒有任何意義。
 * ------------------------------------------------------------------------- */

const DAY = new Date(2026, 2, 18); // 2026-03-18
const RANGE: DateRange = { from: new Date(2026, 2, 9), to: new Date(2026, 2, 20) };

const meta = {
  title: "表單輸入/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  argTypes: {
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    defaultOpen: { control: "boolean", description: "一打開就展開日曆，方便看面板本身。" },
    container: { control: false },
    value: { control: false },
    defaultValue: { control: false },
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：還沒選。 */
export const Playground: Story = {
  args: { placeholder: "選一個日期" },
  render: (args) => (
    <div className="w-64">
      <DatePicker {...args} />
    </div>
  ),
};

/** 選好之後欄位顯示的是格式化過的日期，不是原始值。 */
export const Selected: Story = {
  args: { defaultValue: DAY },
  render: (args) => (
    <div className="w-64">
      <DatePicker {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: DAY },
  render: (args) => (
    <div className="w-64">
      <DatePicker {...args} />
    </div>
  ),
};

/** 展開的樣子。日曆是 portal 出去的，所以它也該跟著工具列的主題與品牌走。 */
export const Open: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="h-100 w-64">
      <DatePicker defaultOpen defaultValue={DAY} />
    </div>
  ),
};

export const WithField: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="w-64">
      <Field id="ship" label="預計上線日" error="這天是國定假日" required>
        <DatePicker id="ship" aria-invalid aria-describedby="ship-help" defaultValue={DAY} />
      </Field>
    </div>
  ),
};

/* ----------------------------- 區間 ----------------------------- */

/** 兩個月並排。點第一下是起點，第二下是終點，中間那段會跟著亮起來。 */
export const Range: Story = {
  name: "DateRangePicker",
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-72">
      <DateRangePicker defaultValue={RANGE} />
    </div>
  ),
};

/**
 * `closeDelay` 是選完之後面板留在畫面上的時間。設成 0 會在落下的同一幀收起來，
 * 使用者看不到自己選了什麼；預設 700ms 剛好夠看一眼。
 */
export const RangeControlled: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => {
    const [range, setRange] = React.useState<DateRange | undefined>(RANGE);
    const label = range?.from
      ? `${range.from.toLocaleDateString("zh-TW")} – ${range.to?.toLocaleDateString("zh-TW") ?? "…"}`
      : "尚未選擇";

    return (
      <div className="flex w-72 flex-col gap-3">
        <DateRangePicker value={range} onChange={setRange} />
        <p className="font-sans text-xs text-(--text-secondary)">{label}</p>
      </div>
    );
  },
};
