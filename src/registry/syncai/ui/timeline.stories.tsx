import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Badge } from "./badge";
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineHeader,
  TimelineItem,
  TimelineItemLabel,
  TimelineTime,
  TimelineTitle,
} from "./timeline";

/* ---------------------------------------------------------------------------
 * Timeline 是一串按時間排好的事件：部署紀錄、審核流程、版本更新。
 *
 * 四個節點狀態要分清楚 —— `current` 是「正在這一步」，它有一圈光暈；`done` 是
 * 已經過去的；`pending` 是還沒到的；`error` 是在這一步停住了。一串裡面最多只該
 * 有一個 current，不然就不知道現在到底在哪。
 *
 * `label` 是軌道左邊那一欄，寬度固定 —— 版號、日期那種對齊才好看的東西放這裡，
 * 塞進標題裡會讓每一列的起點都不一樣。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "資料展示/Timeline",
  component: Timeline,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一串進行中的流程。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-96">
      <Timeline {...args}>
        <TimelineItem status="done">
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>建立部署</TimelineTitle>
              <TimelineTime>09:12</TimelineTime>
            </TimelineHeader>
            <TimelineDescription>由 CI 觸發，提交 4f2c1a。</TimelineDescription>
          </TimelineContent>
        </TimelineItem>

        <TimelineItem status="done">
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>建置映像檔</TimelineTitle>
              <TimelineTime>09:14</TimelineTime>
            </TimelineHeader>
            <TimelineDescription>耗時 1 分 48 秒。</TimelineDescription>
          </TimelineContent>
        </TimelineItem>

        <TimelineItem status="current">
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>推送到節點</TimelineTitle>
              <TimelineTime>進行中</TimelineTime>
            </TimelineHeader>
            <TimelineDescription>3 個節點中的第 2 個。</TimelineDescription>
          </TimelineContent>
        </TimelineItem>

        <TimelineItem status="pending">
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>健康檢查</TimelineTitle>
            </TimelineHeader>
          </TimelineContent>
        </TimelineItem>
      </Timeline>
    </div>
  ),
};

/* ----------------------------- 狀態 ----------------------------- */

/** 四個節點排在一起看差別。 */
export const Statuses: Story = {
  render: () => (
    <div className="w-96">
      <Timeline>
        {(["done", "current", "pending", "error"] as const).map((status) => (
          <TimelineItem key={status} status={status}>
            <TimelineContent>
              <TimelineHeader>
                <TimelineTitle>{status}</TimelineTitle>
              </TimelineHeader>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  ),
};

/** 停在某一步的樣子。error 之後的節點一律留 pending —— 它們沒有發生過。 */
export const Failed: Story = {
  render: () => (
    <div className="w-96">
      <Timeline>
        <TimelineItem status="done">
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>建置映像檔</TimelineTitle>
              <TimelineTime>09:14</TimelineTime>
            </TimelineHeader>
          </TimelineContent>
        </TimelineItem>
        <TimelineItem status="error">
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>推送到節點</TimelineTitle>
              <TimelineTime>09:16</TimelineTime>
            </TimelineHeader>
            <TimelineDescription>節點 03 沒有回應，已回滾。</TimelineDescription>
          </TimelineContent>
        </TimelineItem>
        <TimelineItem status="pending">
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>健康檢查</TimelineTitle>
            </TimelineHeader>
          </TimelineContent>
        </TimelineItem>
      </Timeline>
    </div>
  ),
};

/* ----------------------------- 版型 ----------------------------- */

/** 左欄放版號。寬度固定，所以每一列的標題都從同一個位置開始。 */
export const WithLabel: Story = {
  render: () => (
    <div className="w-[30rem]">
      <Timeline>
        {[
          { version: "v2.4.0", title: "重試邏輯改寫", date: "3 月 18 日" },
          { version: "v2.3.1", title: "修正圖表色階", date: "3 月 11 日" },
          { version: "v2.3.0", title: "新增稽核紀錄", date: "3 月 2 日" },
        ].map((release, index) => (
          <TimelineItem
            key={release.version}
            size="compact"
            status={index === 0 ? "current" : "done"}
            label={
              <TimelineItemLabel>
                <Badge tone="soft" size="sm">
                  {release.version}
                </Badge>
              </TimelineItemLabel>
            }
          >
            <TimelineContent>
              <TimelineHeader>
                <TimelineTitle>{release.title}</TimelineTitle>
                <TimelineTime>{release.date}</TimelineTime>
              </TimelineHeader>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  ),
};
