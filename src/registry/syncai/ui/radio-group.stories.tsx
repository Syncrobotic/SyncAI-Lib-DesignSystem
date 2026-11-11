import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Field } from "./field";
import { RadioGroup, RadioGroupItem } from "./radio-group";

/* ---------------------------------------------------------------------------
 * Radio 是「幾個裡面挑一個」，而且那一組選項是互斥的。可以什麼都不選、或可以複
 * 選的話，要用的是 Checkbox。
 *
 * 一顆 18px 的圓；每個狀態換的是邊框、填色與光暈，不是疊上新的圖層。群組本身是
 * Radix 的 Root，鍵盤的上下左右由它處理。
 * ------------------------------------------------------------------------- */

const OPTIONS = [
  { value: "standard", label: "標準", hint: "共用運算資源" },
  { value: "dedicated", label: "專用", hint: "獨立節點" },
  { value: "edge", label: "邊緣", hint: "就近部署" },
];

const meta = {
  title: "表單輸入/Radio",
  component: RadioGroup,
  tags: ["autodocs"],
  argTypes: {
    disabled: { control: "boolean", description: "整組停用。單顆要停用時給那一個 Item。" },
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一組垂直的選項。 */
export const Playground: Story = {
  args: { defaultValue: "standard" },
  parameters: { layout: "padded" },
  render: (args) => (
    <RadioGroup {...args}>
      {OPTIONS.map((option) => (
        <label key={option.value} className="flex items-center gap-2 font-sans text-sm">
          <RadioGroupItem value={option.value} id={option.value} />
          {option.label}
        </label>
      ))}
    </RadioGroup>
  ),
};

/* ----------------------------- 狀態 ----------------------------- */

/** 四種長相排在一起：未選、已選、停用、錯誤。 */
export const States: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="flex flex-col gap-4">
      <RadioGroup defaultValue="b" className="flex flex-row gap-6">
        <label className="flex items-center gap-2 font-sans text-sm">
          <RadioGroupItem value="a" />
          未選
        </label>
        <label className="flex items-center gap-2 font-sans text-sm">
          <RadioGroupItem value="b" />
          已選
        </label>
        <label className="flex items-center gap-2 font-sans text-sm opacity-100">
          <RadioGroupItem value="c" disabled />
          停用
        </label>
        <label className="flex items-center gap-2 font-sans text-sm">
          <RadioGroupItem value="d" aria-invalid />
          錯誤
        </label>
      </RadioGroup>
    </div>
  ),
};

/* ----------------------------- 版型 ----------------------------- */

/** 選項只有兩三個而且標籤很短時可以橫排。超過三個就該回到直排。 */
export const Horizontal: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <RadioGroup defaultValue="yes" orientation="horizontal" className="flex flex-row gap-6">
      <label className="flex items-center gap-2 font-sans text-sm">
        <RadioGroupItem value="yes" />
        是
      </label>
      <label className="flex items-center gap-2 font-sans text-sm">
        <RadioGroupItem value="no" />
        否
      </label>
    </RadioGroup>
  ),
};

/**
 * 每個選項帶一行說明時，說明要在標籤底下，而不是接在後面 —— 接在後面會讓那一
 * 列長到看不出哪個字是選項名稱。
 */
export const WithDescriptions: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <RadioGroup defaultValue="dedicated" className="gap-4">
      {OPTIONS.map((option) => (
        <label key={option.value} className="flex items-start gap-3">
          <RadioGroupItem value={option.value} className="mt-0.5" />
          <span className="flex flex-col gap-0.5">
            <span className="font-sans text-sm font-bold">{option.label}</span>
            <span className="font-sans text-xs text-(--text-secondary)">{option.hint}</span>
          </span>
        </label>
      ))}
    </RadioGroup>
  ),
};

/** 群組不能被 `<label for>` 指到，所以用 `aria-labelledby` 指 Field 的標籤。 */
export const WithField: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <Field id="plan" label="部署方式" error="這個區域不支援邊緣部署" required>
      <RadioGroup defaultValue="edge" aria-labelledby="plan-label" aria-describedby="plan-help">
        {OPTIONS.map((option) => (
          <label key={option.value} className="flex items-center gap-2 font-sans text-sm">
            <RadioGroupItem value={option.value} aria-invalid={option.value === "edge"} />
            {option.label}
          </label>
        ))}
      </RadioGroup>
    </Field>
  ),
};
