import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Field } from "./field";
import { DigitalDial, TimePicker, formatTime, type TimeValue } from "./time-picker";

/* ---------------------------------------------------------------------------
 * TimePicker 是一個欄位加三根滾輪：時、分、秒。它跟 DatePicker 是一對 —— 同一
 * 種欄位長相，同一套彈出面板。
 *
 * 滾輪是真的在捲，不是一張選單：每一欄都是可以捲動的清單，選中的那一項停在中
 * 間。所以它適合「大概幾點」，要精確輸入的話，一個 `type="time"` 的欄位反而快。
 *
 * story 的時間都寫死。沙箱是會被截圖比對的，用當下時間的話每次跑出來都不一樣，
 * 那種差異沒有任何意義。
 *
 * 注意：這個元件會隨 registry 發布，但文件站目前沒有它的頁 —— 它不在
 * component-pages.ts 的四十四個裡面。沙箱是現在唯一看得到它的地方。
 * ------------------------------------------------------------------------- */

const TIME: TimeValue = { hours: 9, minutes: 30, seconds: 0 };

const meta = {
  title: "表單輸入/Time Picker",
  component: TimePicker,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    disabled: { control: "boolean" },
    defaultOpen: { control: "boolean", description: "一打開就展開滾輪，方便看面板本身。" },
    container: { control: false },
    value: { control: false },
    defaultValue: { control: false },
  },
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。點開捲一下三根滾輪。 */
export const Playground: Story = {
  args: { defaultValue: TIME },
  render: (args) => (
    <div className="w-56">
      <TimePicker {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { defaultValue: TIME, disabled: true },
  render: (args) => (
    <div className="w-56">
      <TimePicker {...args} />
    </div>
  ),
};

/** 展開的樣子。面板是 portal 出去的，所以它也該跟著工具列的主題與品牌走。 */
export const Open: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="h-[26rem] w-56">
      <TimePicker defaultOpen defaultValue={TIME} />
    </div>
  ),
};

/** 受控。`formatTime` 是元件自己用的格式化函式，也一起匯出給呼叫端用。 */
export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [time, setTime] = React.useState<TimeValue>(TIME);

    return (
      <div className="flex w-56 flex-col gap-3">
        <TimePicker value={time} onChange={setTime} />
        <p className="font-sans text-xs text-(--text-secondary)">送出的值：{formatTime(time)}</p>
      </div>
    );
  },
};

export const WithField: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-56">
      <Field id="window" label="維護時段起點" hint="會以你所在的時區計算">
        <TimePicker id="window" aria-describedby="window-help" defaultValue={TIME} />
      </Field>
    </div>
  ),
};

/* ----------------------------- 零件 ----------------------------- */

/**
 * 滾輪本身也單獨匯出。版面上已經有自己的欄位、只需要那三根輪子時用這個 —— 例如
 * 一個排程設定頁把時間直接攤在畫面上，不必再點一次才看得到。
 */
export const DialOnly: Story = {
  name: "DigitalDial",
  parameters: { controls: { disable: true } },
  render: () => {
    const [time, setTime] = React.useState<TimeValue>(TIME);
    return <DigitalDial value={time} onChange={setTime} />;
  },
};
