"use client";

import * as React from "react";

import {
  NotificationCard,
  NotificationCardDescription,
  NotificationCardHeader,
  NotificationCardTime,
  NotificationCardTitle,
  NotificationCenter,
  NotificationCenterAction,
  NotificationCenterFooter,
  NotificationCenterHeader,
  NotificationCenterTitle,
  NotificationCount,
  NotificationFilter,
  NotificationFilters,
  NotificationList,
  NotificationNew,
} from "@/registry/syncai/ui/notification-center";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 這一頁是 client component：篩選那一段要真的切得動，卡片的滑過與按下也要看得
 * 出來。 */

type Notice = {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  mention?: boolean;
};

const NOTICES: Notice[] = [
  {
    id: "1",
    title: "Export Successful",
    body: "Your component library documentation (PDF) is ready for download.",
    time: "2 minutes ago",
    unread: true,
  },
  {
    id: "2",
    title: "Mentioned by Alex",
    body: "@developer Please review the new Variable Mapping foundations.",
    time: "1 hour ago",
    unread: true,
    mention: true,
  },
  {
    id: "3",
    title: "System Update",
    body: "LocalMind icons have been updated to v2.1.0. Sync your assets now.",
    time: "3 hours ago",
    unread: true,
  },
  {
    id: "4",
    title: "Workspace Shared",
    body: "Architectural Ledger invited you to join the 'Foundations' team.",
    time: "Yesterday",
    unread: false,
  },
];

function Feed({ notices, interactive }: { notices: Notice[]; interactive?: boolean }) {
  return (
    <NotificationList>
      {notices.map((notice) => (
        <NotificationCard
          key={notice.id}
          status={notice.unread ? "unread" : "read"}
          interactive={interactive}
          onClick={interactive ? () => {} : undefined}
        >
          <NotificationCardHeader>
            <NotificationCardTitle>{notice.title}</NotificationCardTitle>
            {notice.unread ? <NotificationNew /> : null}
          </NotificationCardHeader>
          <NotificationCardDescription muted={!notice.unread}>{notice.body}</NotificationCardDescription>
          <NotificationCardTime>{notice.time}</NotificationCardTime>
        </NotificationCard>
      ))}
    </NotificationList>
  );
}

function Header({ unread, action = true }: { unread: number; action?: boolean }) {
  return (
    <NotificationCenterHeader>
      <span className="flex items-center gap-2">
        <NotificationCenterTitle>Notifications</NotificationCenterTitle>
        <NotificationCount count={unread} />
      </span>
      {action ? <NotificationCenterAction>Mark Read</NotificationCenterAction> : null}
    </NotificationCenterHeader>
  );
}

/* ------------------------------- 01. Ungrouped ------------------------------- */

function StandardDemo() {
  return (
    <NotificationCenter>
      <Header unread={NOTICES.filter((n) => n.unread).length} />
      <Feed notices={NOTICES} interactive />
      <NotificationCenterFooter>
        <a href="#all">View all notifications</a>
      </NotificationCenterFooter>
    </NotificationCenter>
  );
}

/* -------------------------------- 02. Grouped -------------------------------- */

function FilteredDemo() {
  const [tab, setTab] = React.useState<"all" | "unread" | "mentions">("all");
  const shown = NOTICES.filter((notice) =>
    tab === "all" ? true : tab === "unread" ? notice.unread : Boolean(notice.mention),
  );

  return (
    <NotificationCenter>
      <Header unread={NOTICES.filter((n) => n.unread).length} />
      <NotificationFilters>
        {(
          [
            ["all", "All"],
            ["unread", "Unread"],
            ["mentions", "Mentions"],
          ] as const
        ).map(([value, label]) => (
          <NotificationFilter key={value} active={tab === value} onClick={() => setTab(value)}>
            {label}
          </NotificationFilter>
        ))}
      </NotificationFilters>
      <Feed notices={shown} interactive />
      <NotificationCenterFooter>
        <a href="#all">View all notifications</a>
      </NotificationCenterFooter>
    </NotificationCenter>
  );
}

/* --------------------------------- 03. States --------------------------------- */

function StateDemo() {
  return (
    <NotificationCenter>
      <NotificationList className="py-5">
        <NotificationCard status="unread" interactive onClick={() => {}}>
          <NotificationCardHeader>
            <NotificationCardTitle>未讀</NotificationCardTitle>
            <NotificationNew />
          </NotificationCardHeader>
          <NotificationCardDescription>整張卡帶一層品牌色的薄底。</NotificationCardDescription>
          <NotificationCardTime>2 minutes ago</NotificationCardTime>
        </NotificationCard>
        <NotificationCard status="read" interactive onClick={() => {}}>
          <NotificationCardHeader>
            <NotificationCardTitle>已讀</NotificationCardTitle>
          </NotificationCardHeader>
          <NotificationCardDescription muted>底退回面板色，說明再淡一階。</NotificationCardDescription>
          <NotificationCardTime>Yesterday</NotificationCardTime>
        </NotificationCard>
      </NotificationList>
    </NotificationCenter>
  );
}

export default function NotificationCenterPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Notification Center
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Notification Center
            是一處累積而非打斷的訊息中樞，把系統事件、協作提及與狀態變更收攏成一條可以回溯的清單，未讀狀態由整張卡片的底色承載而非角落的小圓點，讓使用者在掃視時一眼就分得出哪些還沒處理。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Ungrouped"
            code={`<NotificationCenter>\n  <NotificationCenterHeader>\n    <span className="flex items-center gap-2">\n      <NotificationCenterTitle>Notifications</NotificationCenterTitle>\n      <NotificationCount count={3} />\n    </span>\n    <NotificationCenterAction>Mark Read</NotificationCenterAction>\n  </NotificationCenterHeader>\n\n  <NotificationList>\n    <NotificationCard status="unread" interactive onClick={open}>\n      <NotificationCardHeader>\n        <NotificationCardTitle>Export Successful</NotificationCardTitle>\n        <NotificationNew />\n      </NotificationCardHeader>\n      <NotificationCardDescription>…</NotificationCardDescription>\n      <NotificationCardTime>2 minutes ago</NotificationCardTime>\n    </NotificationCard>\n  </NotificationList>\n\n  <NotificationCenterFooter>\n    <a href="/notifications">View all notifications</a>\n  </NotificationCenterFooter>\n</NotificationCenter>`}
            codeFooter="未讀數是 0 的時候那顆紅章整個不畫 —— 一個寫著 0 的紅點比沒有紅點更吵。"
          >
            <PreviewPanel className="items-start py-10">
              <StandardDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-start py-10">
              <StandardDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Grouped"
            code={`{/* 頁首底下多一排膠囊；篩出哪些是呼叫端的事 */}\n<NotificationFilters>\n  <NotificationFilter active onClick={() => setTab("all")}>All</NotificationFilter>\n  <NotificationFilter onClick={() => setTab("unread")}>Unread</NotificationFilter>\n  <NotificationFilter onClick={() => setTab("mentions")}>Mentions</NotificationFilter>\n</NotificationFilters>`}
            codeFooter="三顆膠囊是真的可以切的。清單空了的時候要說一句話，不要留一塊空白 —— 「都看完了」本身就是一個好消息。"
          >
            <PreviewPanel className="items-start py-10">
              <FilteredDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-start py-10">
              <FilteredDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Read & Unread"
            code={`<NotificationCard status="unread" interactive onClick={open}>…</NotificationCard>\n<NotificationCard status="read" interactive onClick={open}>\n  {/* 已讀的說明再淡一階 */}\n  <NotificationCardDescription muted>…</NotificationCardDescription>\n</NotificationCard>`}
            codeFooter="滑過與按下是同一層色的兩種濃度，疊在卡自己的底上，所以已讀未讀共用一條規則；深色疊的是白色，因為深色上的反饋只能加光。"
          >
            <PreviewPanel className="items-start py-10">
              <StateDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-start py-10">
              <StateDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["NotificationCard", "NotificationCount", "NotificationFilter", "NotificationCardDescription"]} />
      </Reveal>
    </div>
  );
}
