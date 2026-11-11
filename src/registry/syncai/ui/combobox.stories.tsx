import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Search } from "lucide-react";

import { Autocomplete, Combobox } from "./combobox";
import { Field } from "./field";

/* ---------------------------------------------------------------------------
 * Combobox 是「清單太長，先打幾個字縮小範圍」。四五個選項用 Select 就夠了，這個
 * 是給幾十個以上、或使用者心裡已經有答案只是懶得捲的情況。
 *
 * 同一支檔案裡有兩個元件：Combobox 選一個，Autocomplete 選多個並把選到的變成一
 * 排籌碼。`creatable` 再讓它接受清單上沒有的字 —— 標籤輸入就是這樣做的。
 * ------------------------------------------------------------------------- */

const TIMEZONES = [
  { value: "taipei", label: "Asia/Taipei" },
  { value: "tokyo", label: "Asia/Tokyo" },
  { value: "singapore", label: "Asia/Singapore" },
  { value: "berlin", label: "Europe/Berlin" },
  { value: "london", label: "Europe/London" },
  { value: "newyork", label: "America/New_York" },
  { value: "saopaulo", label: "America/Sao_Paulo" },
  { value: "sydney", label: "Australia/Sydney", disabled: true },
];

const meta = {
  title: "表單輸入/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  args: { options: TIMEZONES, placeholder: "搜尋時區" },
  argTypes: {
    options: { control: false },
    disabled: { control: "boolean" },
    placeholder: { control: "text" },
    emptyMessage: { control: "text", description: "一個字都對不上的時候顯示這句。" },
    container: { control: false },
    startAdornment: { control: false },
    endAdornment: { control: false },
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。打幾個字看清單縮小。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-72">
      <Combobox {...args} />
    </div>
  ),
};

/** 已經選好一個。再點開時清單會回到完整的，不是只剩選到的那一個。 */
export const Selected: Story = {
  args: { defaultValue: "tokyo" },
  render: (args) => (
    <div className="w-72">
      <Combobox {...args} />
    </div>
  ),
};

/** 對不上任何選項時給一句話，不要留一塊空白的面板。 */
export const Empty: Story = {
  args: { emptyMessage: "找不到這個時區" },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="w-72">
      <Combobox {...args} defaultOpen />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "taipei" },
  render: (args) => (
    <div className="w-72">
      <Combobox {...args} />
    </div>
  ),
};

/** 前綴圖示常見的是一個放大鏡，讓它一眼看起來就是可以打字的。 */
export const WithAdornment: Story = {
  args: { startAdornment: <Search aria-hidden="true" className="size-4" /> },
  render: (args) => (
    <div className="w-72">
      <Combobox {...args} />
    </div>
  ),
};

export const WithField: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="w-72">
      <Field id="tz" label="時區" hint="會影響排程與報表的時間" required>
        <Combobox options={TIMEZONES} placeholder="搜尋時區" aria-describedby="tz-help" />
      </Field>
    </div>
  ),
};

/* ----------------------------- Autocomplete ----------------------------- */

/** 多選。選到的變成籌碼留在輸入框裡，按 × 或退格可以拿掉。 */
export const Multiple: Story = {
  name: "Autocomplete",
  parameters: { controls: { disable: true } },
  render: () => {
    const [values, setValues] = React.useState<string[]>(["taipei", "tokyo"]);
    return (
      <div className="w-80">
        <Autocomplete
          options={TIMEZONES}
          value={values}
          onValueChange={setValues}
          placeholder="加入時區"
        />
      </div>
    );
  },
};

/**
 * `creatable` 讓它收下清單上沒有的字。標籤輸入就是這個用法 —— 使用者心裡的分類
 * 本來就不會剛好等於我們預先列好的那幾個。
 */
export const Creatable: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [values, setValues] = React.useState<string[]>(["前端"]);
    return (
      <div className="w-80">
        <Autocomplete
          creatable
          options={[
            { value: "前端", label: "前端" },
            { value: "後端", label: "後端" },
            { value: "設計", label: "設計" },
          ]}
          value={values}
          onValueChange={setValues}
          placeholder="輸入標籤後按 Enter"
        />
      </div>
    );
  },
};
