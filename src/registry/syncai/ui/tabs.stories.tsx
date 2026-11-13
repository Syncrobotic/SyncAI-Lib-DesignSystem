import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BarChart3, Settings, Users } from "lucide-react";

import { Badge } from "./badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

/* ---------------------------------------------------------------------------
 * Tabs 把同一層的幾塊內容疊在一起，一次看一塊。注意是「同一層」—— 分頁不是導
 * 覽，使用者按了之後不會離開這一頁，網址也通常不變。
 *
 * 作用中的那條標記是**一條**，在分頁之間滑過去，而不是每一個分頁各畫一條然後
 * 閃現。它靠量測作用中的觸發器決定要移到哪、要多寬。
 *
 * 三種外觀：underline 是一條線在分頁底下，capsule 是一顆膠囊在軌道裡滑，
 * enclosed 是方角的分頁卡。
 * ------------------------------------------------------------------------- */

const PANELS = [
  { value: "overview", label: "總覽", body: "這個月有 128 次部署，平均延遲 84 ms。" },
  { value: "members", label: "成員", body: "48 位成員，其中 6 位是管理員。" },
  { value: "settings", label: "設定", body: "自動擴充已開啟，上限 12 個節點。" },
];

const meta = {
  title: "導航/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { defaultValue: "overview" },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。切換時看那條標記滑過去。 */
export const Playground: Story = {
  render: (args) => (
    <Tabs {...args} className="w-[32rem]">
      <TabsList>
        {PANELS.map((panel) => (
          <TabsTrigger key={panel.value} value={panel.value}>
            {panel.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {PANELS.map((panel) => (
        <TabsContent key={panel.value} value={panel.value}>
          <p className="font-sans text-sm text-(--text-secondary)">{panel.body}</p>
        </TabsContent>
      ))}
    </Tabs>
  ),
};

/* ----------------------------- 外觀 ----------------------------- */

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-8">
      {(["underline", "capsule", "enclosed"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <span className="font-sans text-xs text-(--text-secondary)">{variant}</span>
          <Tabs defaultValue="overview">
            <TabsList variant={variant}>
              {PANELS.map((panel) => (
                <TabsTrigger key={panel.value} value={panel.value}>
                  {panel.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {/* 面板不能省。每個觸發器都帶著 aria-controls 指向自己的面板，只畫
                一排分頁的話那個 id 指向不存在的東西 —— 畫面看起來正常，輔助技
                術拿到的是一條斷掉的關聯。 */}
            {PANELS.map((panel) => (
              <TabsContent key={panel.value} value={panel.value} className="sr-only">
                {panel.body}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-8">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Tabs key={size} defaultValue="overview">
          <TabsList variant="capsule" size={size}>
            {PANELS.map((panel) => (
              <TabsTrigger key={panel.value} value={panel.value}>
                {panel.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {PANELS.map((panel) => (
            <TabsContent key={panel.value} value={panel.value} className="sr-only">
              {panel.body}
            </TabsContent>
          ))}
        </Tabs>
      ))}
    </div>
  ),
};

/* ----------------------------- 內容 ----------------------------- */

/** 圖示放在標籤前面。它是裝飾，所以一定要留著文字，不能只有圖示。 */
export const WithIcons: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Tabs defaultValue="overview">
      <TabsList variant="capsule">
        <TabsTrigger value="overview">
          <BarChart3 aria-hidden="true" />
          總覽
        </TabsTrigger>
        <TabsTrigger value="members">
          <Users aria-hidden="true" />
          成員
        </TabsTrigger>
        <TabsTrigger value="settings">
          <Settings aria-hidden="true" />
          設定
        </TabsTrigger>
      </TabsList>
      {PANELS.map((panel) => (
        <TabsContent key={panel.value} value={panel.value} className="sr-only">
          {panel.body}
        </TabsContent>
      ))}
    </Tabs>
  ),
};

/** 尾端掛一個數量徽章。數字要是真的，放一個永遠不變的數字比不放更糟。 */
export const WithBadge: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Tabs defaultValue="inbox">
      <TabsList>
        <TabsTrigger value="inbox">
          收件匣
          <Badge shape="circle" size="sm" variant="error">
            3
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="archive">封存</TabsTrigger>
      </TabsList>
      <TabsContent value="inbox" className="sr-only">
        三封未讀。
      </TabsContent>
      <TabsContent value="archive" className="sr-only">
        封存的郵件。
      </TabsContent>
    </Tabs>
  ),
};

/** 單一分頁可以停用 —— 例如那一區還沒有權限。 */
export const DisabledTab: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">總覽</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          帳務
        </TabsTrigger>
        <TabsTrigger value="settings">設定</TabsTrigger>
      </TabsList>
      {["overview", "billing", "settings"].map((value) => (
        <TabsContent key={value} value={value} className="sr-only">
          {value}
        </TabsContent>
      ))}
    </Tabs>
  ),
};
