import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "./button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { Field, fieldControlProps } from "./field";
import { Input } from "./input";

/* ---------------------------------------------------------------------------
 * Dialog 打斷使用者，要他當下回答一件事。打斷是有代價的，所以只有「不回答就不
 * 能繼續」的事才該用 —— 可以晚點再看的用 Toast，不必馬上回答的用 Drawer。
 *
 * 三個尺寸不只是寬度不同，整個節奏都不一樣：sm 是 360 寬、16 圓角、16 間距，lg
 * 是 600 寬、32 圓角、24 間距，連陰影都是另一組。所以「確認刪除」跟「填一張表」
 * 不是同一個殼拉寬，是兩種殼。
 *
 * 破壞性的確認，主要按鈕要用 destructive，而且「取消」要排在前面 —— 預設的落點
 * 應該是不會造成傷害的那一個。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "反饋/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。按一下開起來。 */
export const Playground: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button variant="secondary">開啟對話框</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>要重新部署嗎？</DialogTitle>
          <DialogDescription>
            這會把 v2.4.0 推到三個節點，過程中服務不會中斷。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">取消</Button>
          </DialogClose>
          <Button>重新部署</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/* ----------------------------- 尺寸 ----------------------------- */

/** 三個尺寸是三種殼，不是同一個殼拉寬 —— 圓角、間距與陰影都跟著換。 */
export const Sizes: Story = {
  render: () => (
    <div className="flex gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Dialog key={size}>
          <DialogTrigger asChild>
            <Button variant="secondary">{size}</Button>
          </DialogTrigger>
          <DialogContent size={size}>
            <DialogHeader>
              <DialogTitle>size = {size}</DialogTitle>
              <DialogDescription>圓角、間距與陰影都跟著這個尺寸走。</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">關閉</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  ),
};

/* ----------------------------- 用途 ----------------------------- */

/**
 * 破壞性的確認。主要按鈕是紅的，而且「取消」排在前面 —— 鍵盤或手滑的預設落點該
 * 是不會造成傷害的那一個。
 */
export const Destructive: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive">刪除部署</Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>刪除這個部署？</DialogTitle>
          <DialogDescription>
            刪除後無法復原，這個部署的紀錄與日誌都會一起消失。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">取消</Button>
          </DialogClose>
          <Button variant="destructive">刪除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/** 表單。欄位多到要捲動時，那就不該是對話框了 —— 改用 Drawer 或一整頁。 */
export const WithForm: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>新增部署</Button>
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>新增部署</DialogTitle>
          <DialogDescription>填好之後會立刻開始建置。</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Field id="name" label="名稱" required>
            <Input {...fieldControlProps("name")} placeholder="例如 推論 API" />
          </Field>
          <Field id="image" label="映像檔" hint="留空會沿用上一次的設定">
            <Input {...fieldControlProps("image", { hint: true })} placeholder="ghcr.io/…" />
          </Field>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">取消</Button>
          </DialogClose>
          <Button>建立</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/**
 * 關掉右上角那顆叉。只有在「一定要做出選擇」時才拿掉 —— 而且那時候按 Esc 也要
 * 一起擋掉，不然等於留了一扇後門。
 */
export const WithoutCloseButton: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">必須選一個</Button>
      </DialogTrigger>
      <DialogContent size="sm" showClose={false} onEscapeKeyDown={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>還沒儲存的變更</DialogTitle>
          <DialogDescription>離開前要先決定怎麼處理這些變更。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">捨棄</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>儲存</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/** 預設就打開，方便看殼本身。 */
export const Open: Story = {
  render: () => (
    <div className="h-80">
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>要重新部署嗎？</DialogTitle>
            <DialogDescription>這會把 v2.4.0 推到三個節點。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">取消</Button>
            </DialogClose>
            <Button>重新部署</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  ),
};
