import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Inbox } from "lucide-react";

import { Button } from "./button";
import { EmptyState } from "./empty-state";

/* ---------------------------------------------------------------------------
 * EmptyState 是一塊地方沒有東西可以顯示時該出現的畫面。空白不是答案 —— 使用者
 * 看到空白只會以為壞了。
 *
 * 四種情境要分清楚，因為它們的下一步完全不同：
 *   no-data     本來就還沒有東西 → 給一個「建立第一個」
 *   no-results  有東西但篩掉了   → 給一個「清除條件」
 *   error       拿不到           → 給一個「重試」
 *   onboarding  第一次來         → 給一條路徑
 *
 * 把 no-results 畫成 no-data 是最常見的錯：使用者會以為資料不見了，其實只是自
 * 己的搜尋字串打錯。
 * ------------------------------------------------------------------------- */

const VARIANTS = ["no-data", "no-results", "error", "onboarding"] as const;

const meta = {
  title: "資料展示/Empty State",
  component: EmptyState,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    title: "還沒有任何部署",
    description: "第一次上線之後，這裡會列出每一次的結果。",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: VARIANTS,
      description: "情境。它同時決定預設的圖示與色調 —— 選對了才會配到對的下一步。",
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    orientation: {
      control: "inline-radio",
      options: ["stacked", "inline"],
      description: "inline 是一整列，給塞在卡片或面板裡的小塊空狀態用。",
    },
    icon: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。右邊的 Controls 可以把四種情境轉一遍。 */
export const Playground: Story = {};

/* ----------------------------- 四種情境 ----------------------------- */

/** 每一種的下一步都不一樣，所以 `actions` 要跟著 variant 換。 */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-10">
      <EmptyState
        variant="no-data"
        title="還沒有任何部署"
        description="第一次上線之後，這裡會列出每一次的結果。"
        actions={<Button size="sm">建立第一個部署</Button>}
      />
      <EmptyState
        variant="no-results"
        title="沒有符合的結果"
        description="試著放寬條件，或換一個關鍵字。"
        actions={
          <Button size="sm" variant="secondary">
            清除篩選條件
          </Button>
        }
      />
      <EmptyState
        variant="error"
        title="讀不到部署紀錄"
        description="伺服器沒有回應。這通常是暫時的。"
        actions={
          <Button size="sm" variant="secondary">
            重試
          </Button>
        }
      />
      <EmptyState
        variant="onboarding"
        title="歡迎使用 SyncAI"
        description="三個步驟把第一個服務接上線。"
        actions={<Button size="sm">開始設定</Button>}
      />
    </div>
  ),
};

/* ----------------------------- 版型 ----------------------------- */

/** 三個尺寸。整頁的空狀態用 lg，卡片裡的用 sm。 */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-10">
      {(["lg", "md", "sm"] as const).map((size) => (
        <EmptyState key={size} size={size} title={`size = ${size}`} description="同一段文字在三個尺寸下的樣子。" />
      ))}
    </div>
  ),
};

/** inline 排成一列，圖示在左。塞在卡片或側欄裡時用這個，直排會太高。 */
export const Inline: Story = {
  args: { orientation: "inline", size: "sm" },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="w-96 rounded-xl border border-(--card-hairline) bg-(--bg-surface) p-4">
      <EmptyState {...args} title="沒有待辦" description="目前沒有需要你處理的事。" />
    </div>
  ),
};

/** 圖示可以換成自己的，色調仍然跟著 variant。 */
export const CustomIcon: Story = {
  args: { icon: <Inbox aria-hidden="true" /> },
  parameters: { controls: { disable: true } },
  render: (args) => <EmptyState {...args} title="收件匣是空的" description="新訊息會出現在這裡。" />,
};
