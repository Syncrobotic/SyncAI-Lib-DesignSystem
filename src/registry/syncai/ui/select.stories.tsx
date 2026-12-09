import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Field, fieldControlProps } from "./field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select";

/* ---------------------------------------------------------------------------
 * Select 是從一份固定的清單裡挑一個。清單會長、或使用者需要用打字縮小範圍時，
 * 要用的是 Combobox。
 *
 * 打開的時候面板會跟觸發器接成一塊：相接的那一邊圓角拉平、邊框整條拿掉（不是改
 * 成透明 —— 透明的邊仍然會跟兩側的邊接角，在接縫處留下一個缺口）。面板從哪一邊
 * 展開是 Radix 算的，它把 `data-panel-side` 寫回觸發器上，所以兩邊永遠接得起來。
 *
 * 面板是 portal 到 body 的。這在沙箱裡看得出來 —— 切換工具列的品牌時，面板跟觸
 * 發器要一起變色。
 * ------------------------------------------------------------------------- */

const REGIONS = [
  { value: "tw", label: "台北" },
  { value: "jp", label: "東京" },
  { value: "sg", label: "新加坡" },
  { value: "de", label: "法蘭克福" },
];

const meta = {
  title: "表單輸入/Select",
  component: Select,
  tags: ["autodocs"],
  argTypes: {
    disabled: { control: "boolean" },
    defaultValue: { control: "text" },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。點開看接縫 —— 面板跟觸發器是同一塊。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-64">
      <Select {...args}>
        <SelectTrigger aria-label="部署區域">
          <SelectValue placeholder="選一個區域" />
        </SelectTrigger>
        <SelectContent>
          {REGIONS.map((region) => (
            <SelectItem key={region.value} value={region.value}>
              {region.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
};

/* ----------------------------- 尺寸 ----------------------------- */

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-64 flex-col gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Select key={size} defaultValue="tw">
          <SelectTrigger selectSize={size} aria-label="部署區域">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REGIONS.map((region) => (
              <SelectItem key={region.value} value={region.value}>
                {region.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
    </div>
  ),
};

/* ----------------------------- 狀態 ----------------------------- */

/** 沒選的時候是 placeholder 的顏色，選了之後才是正文的顏色。 */
export const Placeholder: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-64 flex-col gap-3">
      <Select>
        <SelectTrigger aria-label="部署區域">
          <SelectValue placeholder="尚未選擇" />
        </SelectTrigger>
        <SelectContent>
          {REGIONS.map((region) => (
            <SelectItem key={region.value} value={region.value}>
              {region.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select defaultValue="jp">
        <SelectTrigger aria-label="部署區域">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {REGIONS.map((region) => (
            <SelectItem key={region.value} value={region.value}>
              {region.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
};

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-64">
      <Select disabled defaultValue="tw">
        <SelectTrigger aria-label="部署區域">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="tw">台北</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

/** 錯誤時邊框與文字一起變紅 —— 只有邊框變色的話，被選到的值看起來仍然是正常的。 */
export const Invalid: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="w-64">
      <Field id="region" label="部署區域" error="這個區域目前額滿" required>
        <Select>
          <SelectTrigger {...fieldControlProps("region", { error: true })}>
            <SelectValue placeholder="選一個區域" />
          </SelectTrigger>
          <SelectContent>
            {REGIONS.map((region) => (
              <SelectItem key={region.value} value={region.value}>
                {region.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </div>
  ),
};

/* ----------------------------- 分組 ----------------------------- */

/** 選項超過七八個時才分組。四個選項硬分成兩組，只是多兩行字要讀。 */
export const Grouped: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-64">
      <Select defaultValue="tw">
        <SelectTrigger aria-label="部署區域">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>亞太</SelectLabel>
            <SelectItem value="tw">台北</SelectItem>
            <SelectItem value="jp">東京</SelectItem>
            <SelectItem value="sg">新加坡</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>歐洲</SelectLabel>
            <SelectItem value="de">法蘭克福</SelectItem>
            <SelectItem value="uk">倫敦</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  ),
};

/** 單一選項也可以停用，例如那個區域暫時沒有配額。 */
export const DisabledItem: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-64">
      <Select defaultValue="tw">
        <SelectTrigger aria-label="部署區域">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="tw">台北</SelectItem>
          <SelectItem value="jp" disabled>
            東京（額滿）
          </SelectItem>
          <SelectItem value="sg">新加坡</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

/** 預設就打開，方便看面板本身 —— 包括它跟觸發器相接的那條邊。 */
export const Open: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="h-72 w-64">
      <Select defaultOpen defaultValue="tw">
        <SelectTrigger aria-label="部署區域">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {REGIONS.map((region) => (
            <SelectItem key={region.value} value={region.value}>
              {region.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
};
