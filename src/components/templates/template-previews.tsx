"use client";

import * as React from "react";

import { Avatar } from "@/registry/syncai/ui/avatar";
import { Badge } from "@/registry/syncai/ui/badge";
import { Chip } from "@/registry/syncai/ui/chip";
import { Progress } from "@/registry/syncai/ui/progress";
import { SearchInput } from "@/registry/syncai/ui/search-input";
import { Statistic, StatisticLabel, StatisticValue } from "@/registry/syncai/ui/statistic";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { TreeView } from "@/registry/syncai/ui/tree-view";
import { useCardActive } from "@/components/components/card-active";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Templates 總覽每張卡片裡的那一頁。
 *
 * 範本跟元件、組合都不一樣：它本來就是一整頁，所以卡片放的是那一頁的縮圖 ——
 * 左邊一道導覽軌、上面一條頂欄，中間才是那一頁真正在做的事。框是示意的（整頁
 * 的骨架塞不進一張卡），但框裡面是真的 registry 元件，長相與那一頁一致。
 * ------------------------------------------------------------------------- */

const bar = "rounded-full bg-(--fc-hairline)";

/** 一頁的外框：導覽軌加頂欄。七張縮圖共用，所以它們看起來是同一個產品的七頁。 */
function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full overflow-hidden rounded-lg border border-(--fc-hairline) bg-(--bg-surface)">
      <div className="flex w-11 shrink-0 flex-col gap-2 border-r border-(--fc-hairline) p-2.5">
        <div className={cn(bar, "h-1.5 w-full bg-(--brand-active)/50")} />
        <div className={cn(bar, "h-1.5 w-full")} />
        <div className={cn(bar, "h-1.5 w-2/3")} />
        <div className={cn(bar, "h-1.5 w-5/6")} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-(--fc-hairline) px-3 py-2">
          <div className={cn(bar, "h-2 w-16")} />
          <div className={cn(bar, "ml-auto size-4")} />
        </div>
        <div className="min-w-0 flex-1 overflow-hidden p-3">{children}</div>
      </div>
    </div>
  );
}

type Preview = React.ReactNode | ((active: boolean) => React.ReactNode);

const PREVIEWS: Record<string, Preview> = {
  analytics: (active: boolean) => (
    <div className="flex h-full flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <Statistic className="gap-1 p-3">
          <StatisticLabel>造訪</StatisticLabel>
          <StatisticValue value={active ? "32.8" : "28.4"} suffix="k" className="text-[20px]/[1.2]" />
        </Statistic>
        <Statistic className="gap-1 p-3">
          <StatisticLabel>轉換</StatisticLabel>
          <StatisticValue value="4.2" suffix="%" className="text-[20px]/[1.2]" />
        </Statistic>
      </div>
      <svg viewBox="0 0 160 44" preserveAspectRatio="none" className="h-full w-full text-(--brand-active)" aria-hidden="true">
        <polyline
          points={active ? "2,36 30,24 58,30 86,12 114,18 158,4" : "2,30 30,32 58,20 86,26 114,10 158,16"}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-[d] duration-300 ease-standard"
        />
      </svg>
    </div>
  ),

  billing: (active: boolean) => (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-baseline justify-between font-sans text-xs text-(--text-secondary)">
        <span>本期用量</span>
        <span className="font-mono">{active ? "9.4" : "6.1"} / 10 GB</span>
      </div>
      <Progress value={active ? 94 : 61} />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>發票</TableHead>
            <TableHead>狀態</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>INV-0912</TableCell>
            <TableCell>
              <Badge variant="success" tone="soft" size="sm">
                已付款
              </Badge>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>INV-0911</TableCell>
            <TableCell>
              <Badge variant="warning" tone="soft" size="sm">
                待處理
              </Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),

  bookings: (active: boolean) => (
    <div className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        <Chip size="sm" variant="secondary" selected>
          10:00
        </Chip>
        <Chip size="sm" variant="secondary" selected={active}>
          11:30
        </Chip>
        <Chip size="sm" variant="secondary">
          14:00
        </Chip>
        <Chip size="sm" variant="secondary">
          15:30
        </Chip>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 21 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-3.5 rounded-xs",
              i === (active ? 11 : 9) ? "bg-(--brand-active)" : "bg-(--fc-hairline)",
            )}
          />
        ))}
      </div>
    </div>
  ),

  crm: (
    <div className="flex h-full flex-col gap-2">
      <SearchInput value="" onValueChange={() => {}} placeholder="搜尋客戶" />
      {[
        { name: "Ava Chen", initials: "AC", stage: "洽談中", tone: "info" as const },
        { name: "Ben Liu", initials: "BL", stage: "已成交", tone: "success" as const },
      ].map((row) => (
        <div key={row.name} className="flex items-center gap-2 rounded-lg border border-(--fc-hairline) p-2">
          <Avatar initials={row.initials} size="sm" />
          <span className="min-w-0 flex-1 truncate font-sans text-xs font-bold text-(--fc-body)">{row.name}</span>
          <Badge variant={row.tone} tone="soft" size="sm">
            {row.stage}
          </Badge>
        </div>
      ))}
    </div>
  ),

  // 左樹右列在這張卡裡擠不下：TreeView 自己的縮排與兩個圖示吃掉寬度，標籤只
  // 剩 35 卻要 47，而窄卡上右欄會直接塌成 0。改成上下排，兩邊都拿到整個寬度。
  files: (
    <div className="flex h-full flex-col gap-2">
      <TreeView
        data={[
          {
            id: "src",
            label: "專案檔案",
            type: "folder",
            children: [
              { id: "a", label: "App.tsx", type: "file" },
              { id: "b", label: "api.ts", type: "file" },
            ],
          },
        ]}
        defaultExpandedIds={["src"]}
        showIcons
        showSize={false}
      />
      <div className="flex min-w-0 flex-col gap-1.5">
        {["報表.pdf", "名單.csv"].map((f) => (
          <div key={f} className="flex items-center gap-2 rounded-md border border-(--fc-hairline) px-2 py-1.5">
            <span className={cn(bar, "size-3 shrink-0")} />
            <span className="truncate font-sans text-xs text-(--fc-body)">{f}</span>
          </div>
        ))}
      </div>
    </div>
  ),

  inventory: (active: boolean) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>品項</TableHead>
          <TableHead>水位</TableHead>
          <TableHead>狀態</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>濾芯</TableCell>
          <TableCell>
            <Progress value={active ? 72 : 48} size="sm" />
          </TableCell>
          <TableCell>
            <Badge variant="success" tone="soft" size="sm">
              充足
            </Badge>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell>軸承</TableCell>
          <TableCell>
            <Progress value={active ? 24 : 12} size="sm" />
          </TableCell>
          <TableCell>
            <Badge variant="error" tone="soft" size="sm">
              偏低
            </Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),

  users: (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>成員</TableHead>
          <TableHead>角色</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[
          { initials: "AC", name: "Ava Chen", role: "擁有者" },
          { initials: "BL", name: "Ben Liu", role: "編輯者" },
        ].map((row) => (
          <TableRow key={row.initials}>
            <TableCell>
              <span className="flex items-center gap-2">
                <Avatar initials={row.initials} size="sm" />
                <span className="truncate">{row.name}</span>
              </span>
            </TableCell>
            <TableCell>
              <Badge tone="soft" size="sm">
                {row.role}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/**
 * 一個範本的縮圖。查不到就畫名字，並在開發模式喊一聲。
 */
export function TemplatePreview({ slug, label }: { slug: string; label: string }) {
  const active = useCardActive();
  const entry = PREVIEWS[slug];

  if (process.env.NODE_ENV === "development" && !entry) {
    console.warn(`[templates/overview] 「${slug}」沒有縮圖，請在 template-previews.tsx 補一個。`);
  }

  if (!entry) return <span className="font-mono text-xs text-(--text-secondary)">{label}</span>;
  return <PageFrame>{typeof entry === "function" ? entry(active) : entry}</PageFrame>;
}
