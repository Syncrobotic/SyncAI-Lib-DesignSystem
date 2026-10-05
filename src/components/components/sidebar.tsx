"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitFork } from "lucide-react";
import {
  Sidebar,
  SidebarAction,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarNestedItem,
  SidebarSection,
} from "@/registry/syncai/ui/sidebar";
import { COMPONENT_GROUPS as groups } from "@/components/components/component-pages";
import { variantCount } from "@/components/components/component-stats";
import { cn } from "@/lib/utils";

/** rail 是桌機那條（lg 以下整條收起來）；drawer 是同一份內容裝進抽屜給手機用。 */
export type SidebarVariant = "rail" | "drawer";

export function ComponentsSidebar({ variant = "rail" }: { variant?: SidebarVariant }) {
  const pathname = usePathname();
  const activeGroup = groups.find((g) => g.items.some((it) => pathname === `/components/${it.slug}`));
  // 沒有任何一頁命中時（例如 /components 本身）預設攤開第一組。
  const openKey = activeGroup?.key ?? "basic";

  // Two nested boxes on purpose. The <aside> is `self-stretch`, so its fill and
  // right hairline run the whole height of the row and the page's purple never
  // shows beneath the nav. The inner box is what actually sticks — and because
  // its containing block is the (full-height) aside, sticky clamps it to the
  // bottom of the row, which is exactly where the footer starts.
  //
  // sticky, not fixed: an ancestor transform gives a fixed child a containing
  // block, so a fixed aside scrolled away with the content instead of floating,
  // and since fixed takes no layout space main started at x=0 underneath it.
  //
  // Sidebar 本身畫的是一張有圓角、外框與陰影的卡（元件頁的示範就是那個樣子）；
  // 文件站要的是貼齊版面、只有右側一條細線的欄，所以外觀那幾項在這裡關掉，
  // 留下它的結構與互動。
  const body = (
    <Sidebar className={cn("w-full rounded-none border-0 bg-transparent shadow-none", variant === "drawer" && "h-full")}>
      {/* 抽屜裡上面那層已經標出在哪個區段了（而且是選取狀態），這裡不再說
          第二次 —— 手機的畫面高度得留給清單。 */}
      {variant === "drawer" ? null : (
        <SidebarHeader>
          <SidebarBrand title="Components" />
        </SidebarHeader>
      )}

      <SidebarNav>
        {/* 全部群組收在同一個沒有標籤的 Section 裡：SidebarNav 的 gap-6 是給
            「一疊分類」用的，文件站只有一疊，交給 Section 內部的 gap-1。 */}
        <SidebarSection>
          {groups.map((group) => {
            const groupActive = group.key === activeGroup?.key;
            return (
              // SidebarGroup 的開合是自己的 state，defaultOpen 只在掛載時讀一次。
              // key 帶上當下該攤開的是哪一組，換頁換組時整批重掛，defaultOpen 才會
              // 重新生效 —— 同一組之內換頁 key 不變，使用者手動收合的狀態也就留著。
              <SidebarGroup
                key={`${group.key}:${openKey}`}
                icon={group.icon}
                label={group.label}
                active={groupActive}
                defaultOpen={group.key === openKey}
              >
                {group.items.map((it) => {
                  const href = `/components/${it.slug}`;
                  const active = pathname === href;
                  // 這個元件提供幾種變體。沒有的就不畫 —— 一個 0 要人讀完才知道
                  // 它等於沒有，而留白已經說完了。
                  const variants = variantCount(it);
                  return (
                    <SidebarNestedItem
                      key={it.slug}
                      asChild
                      active={active}
                      className={cn(!it.ready && !active && "opacity-70")}
                    >
                      {/* pr-3 對齊群組抬頭的收合箭頭：抬頭那一列有 12 的右內距，
                          而子項目沒有，不補的話數字會比箭頭多出去 12。 */}
                      <Link href={href} className="flex w-full items-center justify-between gap-2 pr-3">
                        <span className="truncate">{it.label}</span>
                        {variants > 0 ? (
                          // 給它一個底，是為了跟群組抬頭的收合箭頭分開。兩者同色、
                          // 同大小又對齊在同一條垂直線上，掃過去會讀成同一種東西；
                          // 有容器的讀作資料，沒容器的讀作可以按的控制項。
                          //
                          // 底色取自文字本身而不是固定的 token：選取中的那一列有自己
                          // 的底，而那個底跟 --fc-chip-bg 幾乎同值（亮色量出來 1.03），
                          // 藥丸在那一列會整個不見。用 current/10 的話，不管底下是白的、
                          // 淺紫的還是深的，它都相對加深一階。
                          //
                          // 整體仍然很安靜 —— 做區分的是形狀，不是對比。墨維持滿版：
                          // 85% 疊在這個底上，亮色量出來 4.49，差 0.01 過不了 AA。
                          //
                          // font-normal 釘住：目前這一列是粗體的，數字跟著粗起來就會
                          // 跟其他列的數字長得不一樣，而它在每一列都是同一種東西。
                          <span className="shrink-0 rounded-full bg-current/10 px-1.5 py-0.5 font-sans text-[11px] font-normal tabular-nums text-(--text-secondary)">
                            {variants}
                            {/* 單獨一個數字在讀屏上沒有意思，補一個看不見的單位。 */}
                            <span className="sr-only"> 種變體</span>
                          </span>
                        ) : null}
                      </Link>
                    </SidebarNestedItem>
                  );
                })}
              </SidebarGroup>
            );
          })}
        </SidebarSection>
      </SidebarNav>

      <SidebarFooter>
        <SidebarAction href="https://github.com" target="_blank" rel="noreferrer">
          <GitFork className="size-3.5" aria-hidden="true" />
          View GitHub
        </SidebarAction>
      </SidebarFooter>
    </Sidebar>
  );

  if (variant === "drawer") {
    return <div className="h-full bg-(--bg-surface)">{body}</div>;
  }

  return (
    <aside className="hidden w-64 shrink-0 self-stretch border-r border-(--fc-hairline) bg-(--bg-surface) lg:block lg:z-20">
      <div className="sticky top-16 h-[min(calc(100dvh-4rem),100%)]">
        {body}
      </div>
    </aside>
  );
}
