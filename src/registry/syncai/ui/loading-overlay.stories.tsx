import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "./button";
import { LoadingOverlay, OrbitalSpinner, SuccessMark } from "./loading-overlay";

/* ---------------------------------------------------------------------------
 * LoadingOverlay 蓋住整個畫面說「等一下」。它是擋路的，所以門檻要高：只有在使
 * 用者**不能**在這段時間做別的事時才用 —— 付款送出、匯入檔案那種。局部的等待用
 * Skeleton，背景的工作用 Toast。
 *
 * 它有兩個狀態：`loading` 轉圈，`complete` 打勾。打勾那一下很重要 —— 直接消失
 * 會讓人懷疑到底成功了沒。
 *
 * 這幾則 story 把它掛在一個容器裡（`container`），不是整個視窗 —— 不然遮罩會蓋
 * 掉整個沙箱，連工具列都點不到。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "反饋/Loading Overlay",
  component: LoadingOverlay,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    open: { control: "boolean" },
    state: { control: "inline-radio", options: ["loading", "complete"] },
    label: { control: "text" },
    completeLabel: { control: "text" },
    container: { control: false },
  },
} satisfies Meta<typeof LoadingOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 自己的容器，讓遮罩只蓋住這一塊。 */
function Stage({
  children,
}: {
  children: (container: HTMLElement | null) => React.ReactNode;
}) {
  const [host, setHost] = React.useState<HTMLElement | null>(null);

  return (
    <div
      ref={setHost}
      className="relative h-72 w-[32rem] overflow-hidden rounded-xl border border-(--card-hairline) bg-(--bg-surface) p-6"
    >
      <p className="font-sans text-sm text-(--text-secondary)">
        遮罩蓋住的是這個方框，不是整個沙箱。
      </p>
      {children(host)}
    </div>
  );
}

/** 預設型態：轉圈。 */
export const Playground: Story = {
  render: (args) => <Stage>{(host) => <LoadingOverlay {...args} container={host} />}</Stage>,
};

/** 完成的那一下。打勾會停留一會兒，讓使用者知道成功了。 */
export const Complete: Story = {
  args: { state: "complete", completeLabel: "匯入完成" },
  render: (args) => <Stage>{(host) => <LoadingOverlay {...args} container={host} />}</Stage>,
};

/**
 * 真的跑一次：轉圈 → 打勾 → 收起來。這是這個元件唯一該被看的樣子，兩張靜止的
 * 截圖說不出中間發生了什麼。
 */
export const Sequence: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [phase, setPhase] = React.useState<"idle" | "loading" | "complete">("idle");

    React.useEffect(() => {
      if (phase === "loading") {
        const id = setTimeout(() => setPhase("complete"), 2000);
        return () => clearTimeout(id);
      }
      if (phase === "complete") {
        const id = setTimeout(() => setPhase("idle"), 1400);
        return () => clearTimeout(id);
      }
    }, [phase]);

    return (
      <Stage>
        {(host) => (
          <>
            <Button
              className="mt-4"
              disabled={phase !== "idle"}
              onClick={() => setPhase("loading")}
            >
              匯入資料
            </Button>
            <LoadingOverlay
              open={phase !== "idle"}
              state={phase === "complete" ? "complete" : "loading"}
              label="正在匯入…"
              completeLabel="匯入完成"
              container={host}
            />
          </>
        )}
      </Stage>
    );
  },
};

/** 說明文字要說**正在做什麼**，不是「請稍候」—— 後者等於沒說。 */
export const CustomLabel: Story = {
  args: { label: "正在驗證付款資訊…" },
  render: (args) => <Stage>{(host) => <LoadingOverlay {...args} container={host} />}</Stage>,
};

/* ----------------------------- 零件 ----------------------------- */

/** 兩個零件也可以單獨用，例如放在一張卡片裡，而不是蓋住整個畫面。 */
export const Parts: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-10">
      <OrbitalSpinner />
      <SuccessMark />
    </div>
  ),
};
