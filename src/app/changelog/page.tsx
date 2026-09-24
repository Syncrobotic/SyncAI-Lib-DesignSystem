import { CHANGELOG } from "@/components/home/changelog";
import { ProsePage } from "@/components/site/prose-page";
import { Badge } from "@/registry/syncai/ui/badge";
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineHeader,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/registry/syncai/ui/timeline";

export const metadata = {
  title: "更新紀錄",
};

/* 首頁那張「近期更新紀錄」卡片指過來的地方。內容跟卡片同一份資料，這裡展開成完整
 * 的一條時間軸 —— Timeline 的 compact 尺寸本來就是為版本列設計的。 */
export default function ChangelogPage() {
  return (
    <ProsePage title="更新紀錄">
      <Timeline>
        {CHANGELOG.map((entry, index) => (
          <TimelineItem
            key={entry.version}
            status={index === 0 ? "current" : "pending"}
            size="compact"
            label={
              <Badge
                variant="primary"
                tone={index === 0 ? "solid" : "soft"}
                size="sm"
                shape="rounded"
                // 版號照原樣印：Badge 的 sm 帶 capitalize（給英文標籤用的）。
                className="px-2.5 normal-case"
              >
                {entry.version}
              </Badge>
            }
          >
            <TimelineContent>
              <TimelineHeader>
                <TimelineTitle className={index === 0 ? "text-xl leading-6 font-bold" : undefined}>
                  {entry.title}
                </TimelineTitle>
                <TimelineTime>{entry.date}</TimelineTime>
              </TimelineHeader>
              <TimelineDescription>{entry.description}</TimelineDescription>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </ProsePage>
  );
}
