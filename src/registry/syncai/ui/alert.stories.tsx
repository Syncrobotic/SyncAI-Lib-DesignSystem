import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Sparkles } from "lucide-react";

import {
  Alert,
  AlertAction,
  AlertActions,
  AlertBody,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
} from "./alert";

/* ---------------------------------------------------------------------------
 * Inline Alert 是留在版面裡的一塊訊息 —— 它跟著內容一起捲動，不會自己消失。要
 * 飄一下就走的是 Toast，要擋住整個畫面的是 Dialog。
 *
 * 兩個軸：`variant` 是語意（這是什麼性質的訊息），`tone` 是份量（solid 最重，
 * soft 是一般，hint 最輕、連圖示的底框都沒有）。同一頁出現兩個 solid 的時候，
 * 通常表示其中一個該降成 soft。
 *
 * 它預設是 `role="alert"`，螢幕閱讀器會立刻念出來。純說明性的（例如小技巧）要
 * 自己把 role 換掉，不然每次重新渲染都會打斷使用者正在聽的內容。
 * ------------------------------------------------------------------------- */

const VARIANTS = ["info", "success", "warning", "error", "neutral"] as const;

const meta = {
  title: "反饋/Inline Alert",
  component: Alert,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    variant: { control: "inline-radio", options: VARIANTS },
    tone: {
      control: "inline-radio",
      options: ["solid", "soft", "hint"],
      description: "份量。solid 最重，hint 最輕 —— 同一頁出現兩個 solid 就該降一個。",
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-[32rem]">
      <Alert {...args}>
        <AlertBody>
          <AlertIcon />
          <AlertMain>
            <AlertTitle>排程器已暫停</AlertTitle>
            <AlertDescription>佇列累積超過門檻，系統先停止接收新工作。</AlertDescription>
          </AlertMain>
        </AlertBody>
      </Alert>
    </div>
  ),
};

/* ----------------------------- 語意與份量 ----------------------------- */

export const Variants: Story = {
  parameters: { controls: { exclude: ["variant"] } },
  render: (args) => (
    <div className="flex w-[32rem] flex-col gap-3">
      {VARIANTS.map((variant) => (
        <Alert key={variant} {...args} variant={variant}>
          <AlertBody>
            <AlertIcon />
            <AlertMain>
              <AlertTitle>{variant}</AlertTitle>
              <AlertDescription>同一段文字在五種語意下的樣子。</AlertDescription>
            </AlertMain>
          </AlertBody>
        </Alert>
      ))}
    </div>
  ),
};

export const Tones: Story = {
  parameters: { controls: { exclude: ["tone"] } },
  render: (args) => (
    <div className="flex w-[32rem] flex-col gap-3">
      {(["solid", "soft", "hint"] as const).map((tone) => (
        <Alert key={tone} {...args} variant="warning" tone={tone}>
          <AlertBody>
            <AlertIcon />
            <AlertMain>
              <AlertTitle>tone = {tone}</AlertTitle>
              <AlertDescription>份量不同，語意是同一個。</AlertDescription>
            </AlertMain>
          </AlertBody>
        </Alert>
      ))}
    </div>
  ),
};

/* ----------------------------- 組合 ----------------------------- */

/** 只有一行標題。訊息說得完就不要硬湊一段說明。 */
export const TitleOnly: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[32rem]">
      <Alert variant="success">
        <AlertBody>
          <AlertIcon />
          <AlertMain>
            <AlertTitle>設定已儲存</AlertTitle>
          </AlertMain>
        </AlertBody>
      </Alert>
    </div>
  ),
};

/** 帶動作。動作要是這段訊息的下一步，不是不相干的功能入口。 */
export const WithActions: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[32rem]">
      <Alert variant="error">
        <AlertBody>
          <AlertIcon />
          <AlertMain>
            <AlertTitle>部署失敗</AlertTitle>
            <AlertDescription>節點 03 沒有回應，已自動回滾到 v2.3.1。</AlertDescription>
            <AlertActions>
              <AlertAction>查看日誌</AlertAction>
              <AlertAction>重試</AlertAction>
            </AlertActions>
          </AlertMain>
        </AlertBody>
      </Alert>
    </div>
  ),
};

/** 可以關掉。關掉是使用者的決定，所以錯誤訊息通常不給這顆叉。 */
export const Dismissible: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[32rem]">
      <Alert variant="info">
        <AlertBody>
          <AlertIcon />
          <AlertMain>
            <AlertTitle>有新版本可用</AlertTitle>
            <AlertDescription>v2.5.0 已經發布，含兩項安全性修正。</AlertDescription>
          </AlertMain>
        </AlertBody>
        <AlertClose aria-label="關閉" />
      </Alert>
    </div>
  ),
};

/**
 * 小技巧那種純說明的卡 —— `tone="hint"`，圖示自己換一個，而且**把 role 拿掉**：
 * 它不是警示，不該在每次重新渲染時打斷螢幕閱讀器。
 */
export const Hint: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[32rem]">
      <Alert variant="neutral" tone="hint" role={undefined}>
        <AlertBody>
          <AlertIcon icon={Sparkles} />
          <AlertMain>
            <AlertTitle>小技巧</AlertTitle>
            <AlertDescription>按 ⌘K 可以直接跳到任何一個部署。</AlertDescription>
          </AlertMain>
        </AlertBody>
      </Alert>
    </div>
  ),
};
