import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "./button";
import {
  Toast,
  ToastAction,
  ToastActions,
  ToastBody,
  ToastClose,
  ToastDescription,
  ToastDismiss,
  ToastIcon,
  ToastMain,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  type ToastVariant,
} from "./toast";

/* ---------------------------------------------------------------------------
 * Toast 飄出來、說一句話、自己走掉。它適合「做完了，但你不必停下來」的事。需要
 * 回答的用 Dialog，需要留在畫面上的用 Inline Alert。
 *
 * 它是一整套：Provider 管佇列，Viewport 決定從哪個角落出來，Toast 才是那張卡。
 * 一個 app 裡通常只有一個 Viewport。
 *
 * 動作按鈕的份量要分：只有一顆時用 `outline` 就夠；兩顆時把真正要被按的那顆給
 * `solid`，另一顆留 `ghost` —— 兩顆一樣重等於沒有建議。
 *
 * 這幾則 story 都真的推一張出來，不是畫一張靜止的卡：Toast 最該被看的是它怎麼
 * 進場、怎麼離場。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "反饋/Toast",
  component: Toast,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["simple", "info", "success", "warning", "error", "neutral"],
      description: "simple 是沒有語意的那一張，只有一行字。",
    },
  },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 推一張出來。按鈕可以連按，佇列會疊起來。 */
function Demo({
  variant = "success",
  title = "部署完成",
  description = "v2.4.0 已經在三個節點上線。",
  actions,
  position = "bottom-right",
}: {
  variant?: ToastVariant;
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  position?: React.ComponentProps<typeof ToastViewport>["position"];
}) {
  const [count, setCount] = React.useState(0);

  return (
    <ToastProvider>
      <Button variant="secondary" onClick={() => setCount((n) => n + 1)}>
        推一張出來
      </Button>

      {Array.from({ length: count }, (_, index) => (
        <Toast key={index} variant={variant} duration={6000}>
          <ToastBody>
            {variant !== "simple" ? <ToastIcon /> : null}
            <ToastMain>
              <ToastTitle>{title}</ToastTitle>
              {description ? <ToastDescription>{description}</ToastDescription> : null}
              {actions}
            </ToastMain>
          </ToastBody>
          <ToastClose aria-label="關閉" />
        </Toast>
      ))}

      <ToastViewport position={position} />
    </ToastProvider>
  );
}

/** 預設型態。 */
export const Playground: Story = {
  render: (args) => <Demo variant={args.variant ?? "success"} />,
};

/* ----------------------------- 語意 ----------------------------- */

/** simple 沒有圖示也沒有語意色，就是一行字。 */
export const Simple: Story = {
  parameters: { controls: { disable: true } },
  render: () => <Demo variant="simple" title="已複製到剪貼簿" description="" />,
};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [queue, setQueue] = React.useState<ToastVariant[]>([]);
    const variants = ["info", "success", "warning", "error", "neutral"] as const;

    return (
      <ToastProvider>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => (
            <Button
              key={variant}
              variant="secondary"
              size="sm"
              onClick={() => setQueue((rest) => [...rest, variant])}
            >
              {variant}
            </Button>
          ))}
        </div>

        {queue.map((variant, index) => (
          <Toast key={`${variant}-${index}`} variant={variant} duration={6000}>
            <ToastBody>
              <ToastIcon />
              <ToastMain>
                <ToastTitle>{variant}</ToastTitle>
                <ToastDescription>同一段文字在這個語意下的樣子。</ToastDescription>
              </ToastMain>
            </ToastBody>
            <ToastClose aria-label="關閉" />
          </Toast>
        ))}

        <ToastViewport />
      </ToastProvider>
    );
  },
};

/* ----------------------------- 動作 ----------------------------- */

/** 一顆動作鈕用 `outline`。「復原」是最典型的 —— 它讓這張通知變成可以反悔的。 */
export const OneAction: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Demo
      variant="neutral"
      title="已移到封存"
      description="這個部署不會再出現在清單裡。"
      actions={
        <ToastActions>
          <ToastAction altText="復原" tone="outline">
            復原
          </ToastAction>
        </ToastActions>
      }
    />
  ),
};

/**
 * 兩顆的時候要分輕重：真正要被按的那顆 `solid`，另一顆留 `ghost`。關掉用的是
 * `ToastDismiss`（它是一個 Close），不是第二顆 Action —— Action 會被當成「這張
 * 通知要你做的事」報出來。
 */
export const TwoActions: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Demo
      variant="warning"
      title="還有未儲存的變更"
      description="離開這一頁之前要先決定。"
      actions={
        <ToastActions>
          <ToastAction altText="儲存" tone="solid">
            儲存
          </ToastAction>
          <ToastDismiss>稍後</ToastDismiss>
        </ToastActions>
      }
    />
  ),
};

/* ----------------------------- 位置 ----------------------------- */

/** 六個角落。一個 app 只該有一個 Viewport，位置是全域的決定。 */
export const Positions: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [position, setPosition] =
      React.useState<React.ComponentProps<typeof ToastViewport>["position"]>("top-center");

    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {(
            ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"] as const
          ).map((value) => (
            <Button
              key={value}
              size="sm"
              variant={value === position ? "default" : "secondary"}
              onClick={() => setPosition(value)}
            >
              {value}
            </Button>
          ))}
        </div>
        <Demo key={position} position={position} title="從這個角落出來" description="" />
      </div>
    );
  },
};
