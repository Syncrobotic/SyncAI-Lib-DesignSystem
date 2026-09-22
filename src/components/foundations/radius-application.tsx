"use client";

import * as React from "react";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/registry/syncai/ui/card";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSurface,
  DialogTitle,
} from "@/registry/syncai/ui/dialog";
import { SearchInput } from "@/registry/syncai/ui/search-input";

/**
 * Radius 頁的「實際應用場景」。
 *
 * 這四格原本是手刻的 div 和 span——搜尋框是一個放著 placeholder 文字的 div，
 * 對話框的按鈕是兩顆自己寫的 <button>，標籤是三個絕對定位的 span。在一個講
 * 「系統怎麼用圓角」的頁面上放假元件，示範的就只是我當下手設的那個數字，元件
 * 真正長什麼樣沒人知道。現在四格都是 registry 本人，圓角是它們自己帶來的：
 *
 *   SearchInput → Input 的 Radius-SM   Button → Radius-SM
 *   DialogSurface → Radius-LG          Card → Radius-XL
 *   Badge shape=rounded → Radius-Full
 *
 * 文案也跟著改成這些真實值。Dialog 的 16px 一度對不上規範表（當時 md 12 與
 * lg 24 之間空著），後來規範補了 LG=16 這一階，現在四格都指得到名字。
 *
 * 整個區塊是 client：SearchInput 是受控元件要有 state，DialogTitle 與
 * DialogDescription 是 Radix 的零件、要有 dialog context（standalone 補上）。
 */

/** 示範舞台的底色，跟這一頁其他兩個示範區塊同一階。 */
const stage = { background: "var(--neutral-200)" } as const;

const caption = "text-center text-xs leading-[1.6] text-(--fc-body)";
const stageLabel = "font-sans text-sm tracking-[1.6px] text-(--neutral-400)";

export function RadiusApplication() {
  const [query, setQuery] = React.useState("");

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Search Component */}
      <div className="flex flex-col justify-center gap-6 rounded-md px-8 py-16" style={stage}>
        <span className={`text-center ${stageLabel}`}>Search Component</span>
        <SearchInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search tokens..."
          aria-label="Search tokens"
        />
        <p className={caption}>搜尋框沿用 Input 的 Radius-SM (8px)，與系統其他輸入控制項維持同一個視覺節奏與操作精確感。</p>
      </div>

      {/* System Dialog */}
      <div className="flex flex-col items-center justify-center gap-6 rounded-md p-8 lg:col-span-2" style={stage}>
        <span className={stageLabel}>System Dialog</span>
        <DialogSurface standalone className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Updates?</DialogTitle>
            <DialogDescription>
              Changing the primary radius token will affect 452 components across the entire system.
            </DialogDescription>
          </DialogHeader>
          {/* grid 而不是 footer 預設的 flex：Button 帶著 shrink-0，兩顆並排的
              w-full 在 flex 裡誰都不讓，加起來就是容器的兩倍寬、撐出對話框外。 */}
          <DialogFooter className="grid grid-cols-2 gap-4">
            <Button variant="secondary" className="w-full">
              Cancel
            </Button>
            <Button className="w-full">Publish Changes</Button>
          </DialogFooter>
        </DialogSurface>
        <p className={`max-w-md ${caption}`}>
          對話框容器的 Radius-LG (16px) 比裡面按鈕的 Radius-SM (8px) 大兩階，「容器」與「工具」的結構邏輯就是靠這個差距讀出來的。
        </p>
      </div>

      {/* Status Tags */}
      <div className="flex flex-col items-center justify-center gap-6 rounded-md px-8 py-16" style={stage}>
        <span className={stageLabel}>Status Tags</span>
        <div className="flex w-full flex-wrap items-center justify-center gap-2">
          <Badge variant="primary" tone="solid" shape="rounded" size="md">
            Active
          </Badge>
          <Badge variant="primary" tone="soft" shape="rounded" size="md">
            Review
          </Badge>
          {/* 原本這顆是白字配 10% 白底，壓在 var(--neutral-200) 的舞台上等於一片空白。
              已淘汰是「提醒」不是「錯誤」，所以收到 warning 的淡色調。 */}
          <Badge variant="warning" tone="soft" shape="rounded" size="md">
            Deprecated
          </Badge>
        </div>
        <p className={caption}>
          標籤採用 Radius-Full，這種視覺特徵能讓狀態資訊（如：運作中、待審核）從背景結構中跳脫出來，達成直覺化的視覺分類與識別。
        </p>
      </div>

      {/* Resource Card */}
      <div className="flex flex-col justify-center lg:col-span-2">
        <Card className="h-full overflow-hidden pt-0">
          <div
            className="h-40 w-full shrink-0"
            style={{
              background: "linear-gradient(135deg, var(--neutral-300) 0%, var(--neutral-400) 35%, var(--brand-syncrobotic) 70%, var(--fc-sidebar-heading) 100%)",
            }}
            aria-hidden="true"
          />
          <CardHeader>
            <span className="font-sans text-sm font-bold tracking-[1.6px] text-(--fc-eyebrow)">Resource 01</span>
            <CardTitle>Resource Card</CardTitle>
            <CardAction>
              <span className="text-xs text-(--fc-body)">Nov 2024</span>
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-[1.4] text-(--fc-body)">
              Card 元件的 Radius-XL (24px) 定義了內容區塊的邊界，使多張卡片並列時依然能維持清晰的閱讀節奏，並為介面注入溫潤且專業的視覺質感。
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
