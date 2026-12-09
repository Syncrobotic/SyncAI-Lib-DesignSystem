import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Archive, Pencil, Trash2 } from "lucide-react";

import { Button } from "./button";
import { Field, fieldControlProps } from "./field";
import { Input } from "./input";
import { Popover, PopoverClose, PopoverContent, PopoverItem, PopoverTrigger } from "./popover";

/* ---------------------------------------------------------------------------
 * Popover 是一張貼著觸發器開的小面板，裡面可以放任何東西 —— 一段說明、一組選
 * 項、甚至一個小表單。
 *
 * 跟旁邊三個的分工：Tooltip 只能放一句話而且不能互動；Dropdown 裡面是一排動
 * 作；Dialog 會擋住整個畫面。Popover 是「可以互動但不必打斷」的那一個。
 *
 * 面板 portal 到 body。切換工具列的品牌時它要跟著變色 —— 那是這幾則在沙箱裡最
 * 值得確認的事。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "反饋/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一段說明。 */
export const Playground: Story = {
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild>
        <Button variant="secondary">這是什麼？</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="篩選條件" className="w-72">
        <p className="font-sans text-sm text-(--text-secondary)">
          自動擴充會在佇列長度連續三分鐘超過門檻時增加節點，並在閒置十分鐘後收回。
        </p>
      </PopoverContent>
    </Popover>
  ),
};

/** 四個方向。`align` 再決定它沿著那一邊靠哪一端。 */
export const Sides: Story = {
  render: () => (
    <div className="flex gap-4">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger asChild>
            <Button variant="secondary">{side}</Button>
          </PopoverTrigger>
          <PopoverContent side={side} aria-label={`${side} 面板`} className="w-40">
            <p className="font-sans text-sm">side = {side}</p>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
};

/** 一組選項。`PopoverItem` 是面板裡的一列，`destructive` 給不可逆的那一個。 */
export const WithItems: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">動作</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="更多動作" className="w-48 p-1">
        <PopoverItem>
          <Pencil aria-hidden="true" />
          重新命名
        </PopoverItem>
        <PopoverItem active>
          <Archive aria-hidden="true" />
          封存
        </PopoverItem>
        <PopoverItem destructive>
          <Trash2 aria-hidden="true" />
          刪除
        </PopoverItem>
      </PopoverContent>
    </Popover>
  ),
};

/**
 * 小表單。欄位只有一兩個時這樣做比開對話框輕 —— 使用者的視線不必離開原本的位
 * 置。超過三個欄位就該換 Dialog 或 Drawer。
 */
export const WithForm: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">重新命名</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="篩選條件" className="w-72">
        <div className="flex flex-col gap-4">
          <Field id="rename" label="新名稱">
            <Input {...fieldControlProps("rename")} defaultValue="推論 API" />
          </Field>
          <div className="flex justify-end gap-2">
            <PopoverClose asChild>
              <Button variant="secondary" size="sm">
                取消
              </Button>
            </PopoverClose>
            <PopoverClose asChild>
              <Button size="sm">儲存</Button>
            </PopoverClose>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  ),
};

/** 預設就打開，方便看面板本身。 */
export const Open: Story = {
  render: () => (
    <div className="h-64">
      <Popover defaultOpen>
        <PopoverTrigger asChild>
          <Button variant="secondary">已展開</Button>
        </PopoverTrigger>
        <PopoverContent aria-label="篩選條件" className="w-72">
          <p className="font-sans text-sm text-(--text-secondary)">
            切換工具列的主題或品牌，這張面板要跟著變。
          </p>
        </PopoverContent>
      </Popover>
    </div>
  ),
};
