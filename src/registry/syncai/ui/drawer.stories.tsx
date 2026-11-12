import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "./button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";
import { Field, fieldControlProps } from "./field";
import { Input } from "./input";

/* ---------------------------------------------------------------------------
 * Drawer 從邊緣滑出一整塊面板。跟 Dialog 的分工是「內容有多少」：對話框是一個
 * 問題，抽屜是一份表單或一份詳情 —— 內容會捲動，所以它有自己的 Body。
 *
 * 從哪一邊出來不是隨便挑的：左右兩側是「跟著主內容並排的東西」（詳情、篩選），
 * 上下是「暫時蓋住一塊」（手機上的選單、確認）。兩個方向連頁首高度都不一樣，因
 * 為它們在 Figma 裡本來就是兩種東西。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "反饋/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：從右邊出來。 */
export const Playground: Story = {
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger asChild>
        <Button variant="secondary">開啟抽屜</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>部署詳情</DrawerTitle>
          <DrawerDescription>推論 API · 東京</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="font-sans text-sm text-(--text-secondary)">
            這次部署在 09:14 開始，耗時 1 分 48 秒，推送到三個節點。
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="secondary">關閉</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

/* ----------------------------- 方向與尺寸 ----------------------------- */

/** 四個方向。左右是並排的東西，上下是暫時蓋住一塊。 */
export const Sides: Story = {
  render: () => (
    <div className="flex gap-3">
      {(["left", "right", "top", "bottom"] as const).map((side) => (
        <Drawer key={side}>
          <DrawerTrigger asChild>
            <Button variant="secondary">{side}</Button>
          </DrawerTrigger>
          <DrawerContent side={side}>
            <DrawerHeader>
              <DrawerTitle>side = {side}</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              <p className="font-sans text-sm text-(--text-secondary)">
                左右兩側的頁首是 72，上下是 60 —— 兩個方向本來就是兩種東西。
              </p>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
};

/** 三個寬度：320 / 480 / 640。 */
export const Sizes: Story = {
  render: () => (
    <div className="flex gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Drawer key={size}>
          <DrawerTrigger asChild>
            <Button variant="secondary">{size}</Button>
          </DrawerTrigger>
          <DrawerContent size={size}>
            <DrawerHeader>
              <DrawerTitle>size = {size}</DrawerTitle>
            </DrawerHeader>
            <DrawerBody />
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
};

/* ----------------------------- 用途 ----------------------------- */

/**
 * 表單。抽屜比對話框適合放表單，因為 Body 自己會捲 —— 欄位多的時候頁首與頁尾
 * 會留在原地，送出鈕不會被捲走。
 */
export const WithForm: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>新增部署</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>新增部署</DrawerTitle>
          <DrawerDescription>填好之後會立刻開始建置。</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div className="flex flex-col gap-4">
            {[
              { id: "name", label: "名稱", placeholder: "例如 推論 API" },
              { id: "image", label: "映像檔", placeholder: "ghcr.io/…" },
              { id: "region", label: "區域", placeholder: "Asia/Tokyo" },
              { id: "replicas", label: "節點數", placeholder: "3" },
              { id: "memory", label: "記憶體", placeholder: "4 GiB" },
            ].map((field) => (
              <Field key={field.id} id={field.id} label={field.label}>
                <Input {...fieldControlProps(field.id)} placeholder={field.placeholder} />
              </Field>
            ))}
          </div>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="secondary">取消</Button>
          </DrawerClose>
          <Button>建立</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

/** 預設就打開，方便看殼本身。 */
export const Open: Story = {
  render: () => (
    <div className="h-96">
      <Drawer defaultOpen>
        <DrawerContent side="right" size="sm">
          <DrawerHeader>
            <DrawerTitle>篩選條件</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <p className="font-sans text-sm text-(--text-secondary)">
              篩選器放在抽屜裡時，通常從右邊出來而且用 sm。
            </p>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="secondary">清除</Button>
            </DrawerClose>
            <Button>套用</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  ),
};
