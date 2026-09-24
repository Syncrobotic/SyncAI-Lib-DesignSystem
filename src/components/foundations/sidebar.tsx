"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitFork } from "lucide-react";
import { FOUNDATION_PAGES as topics } from "@/components/foundations/foundation-pages";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarAction,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarSection,
} from "@/registry/syncai/ui/sidebar";

/** rail 是桌機那條（lg 以下整條收起來）；drawer 是同一份內容裝進抽屜給手機用。
 *  兩邊共用同一段 body，改一次兩邊都動到。 */
export type SidebarVariant = "rail" | "drawer";

export function FoundationsSidebar({ variant = "rail" }: { variant?: SidebarVariant }) {
  const pathname = usePathname();

  // 跟 Components 那條一樣，畫在 Sidebar 元件上：外觀那幾項（圓角、外框、陰影）
  // 在這裡關掉，貼齊版面只留右側一條細線，結構與互動留著。這一段沒有分類，所以
  // 每一頁就是一列沒有子項的 SidebarGroup —— 元件本來就把它當扁平項目處理。
  const body = (
    <Sidebar
      className={cn(
        "w-full rounded-none border-0 bg-transparent shadow-none",
        variant === "drawer" && "h-full",
      )}
    >
      {/* 抽屜裡上面那層已經標出在哪個區段了（而且是選取狀態），這裡不再說
          第二次 —— 手機的畫面高度得留給清單。 */}
      {variant === "drawer" ? null : (
        <SidebarHeader>
          <SidebarBrand title="Foundations" />
        </SidebarHeader>
      )}

      <SidebarNav>
        <SidebarSection>
          {topics.map(({ href, label, icon }) => {
            const active = pathname === href;
            return (
              <SidebarGroup key={href} asChild icon={icon} label={label} active={active}>
                <Link href={href} aria-current={active ? "page" : undefined} />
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
    <aside className="hidden w-64 shrink-0 self-stretch border-r border-(--fc-hairline) bg-(--bg-surface) lg:z-20 lg:block">
      <div className="sticky top-16 h-[min(calc(100dvh-4rem),100%)]">{body}</div>
    </aside>
  );
}
