import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandCycle } from "@/components/home/brand-cycle";
import { COMPONENT_GROUPS } from "@/components/components/component-pages";
import { CHANGELOG } from "@/components/home/changelog";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Card } from "@/registry/syncai/ui/card";
import { cn } from "@/lib/utils";

/* 從元件清單算出來，不是寫死的數字 —— 加一頁它就自己長，而且永遠是真的。 */
const COMPONENT_COUNT = COMPONENT_GROUPS.reduce((total, group) => total + group.items.length, 0);

/** 卡片的標題兼連結。整張卡都可以點，但用 after:inset-0 把熱區撐開，而不是把
 *  整張卡包進 <a> —— 卡片裡有按鈕與滑桿那些示範，連結包連結是無效的 HTML。 */
function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="after:absolute after:inset-0 after:content-[''] focus-visible:underline focus-visible:outline-none"
    >
      {children}
    </Link>
  );
}

// 卡片上只列最近兩筆，完整的在 /changelog —— 資料是同一份。
// 徽章站在品牌色的卡片上，系統沒有「壓在品牌底上」的那一階（soft 會是紫底配紫
// 字），所以形狀、尺寸與字級仍然來自 Badge，只有顏色在這裡覆寫：最新那筆實心，
// 其餘半透明。
const changelog = CHANGELOG.slice(0, 2);

/* 卡片的殼交給 Card：手刻的那一版把外框寫成 rgba(83,71,168,.1)、底寫成
 * --bg-surface，那是亮色模式的一組值；Card 吃的是 --cd-bg / --cd-border /
 * --cd-shadow，兩個主題各有一組。抬起來的動作也是 Card 的 hoverable。 */
function CardShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <Card hoverable className={cn("relative gap-4 overflow-hidden p-8", className)}>
      {children}
    </Card>
  );
}

export function BentoGrid() {
  // 三欄從 lg 才開始，不是 md：768 上三欄每欄只有 211，扣掉卡片的 p-10 只剩 131
  // —— 更新紀錄卡那顆 175 寬的按鈕直接溢出。1024 上每欄約 293，裝得下。
  return (
    <Stagger whileInView className="grid w-full grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Column 1: dynamic color system + typography */}
      <StaggerItem className="flex flex-col gap-6">
        <CardShell>
          <h3 className="text-2xl leading-8 text-(--text-primary)">
            <CardLink href="/foundations/color">動態色彩系統</CardLink>
          </h3>
          <p className="text-base leading-6.5 text-(--text-secondary)">
            透過跨品牌的語意色階與層次感系統，讓品牌個性輕鬆轉換，不只是顏色，更是視覺層次。
          </p>
          <div className="pt-2">
            <BrandCycle />
          </div>
        </CardShell>

        <CardShell>
          <h3 className="text-2xl leading-8 text-(--text-primary)">
            <CardLink href="/foundations/typography">品牌字體排版</CardLink>
          </h3>
          <p className="text-base leading-6.5 text-(--text-secondary)">
            定義各產品品牌的字體階層架構，確保跨螢幕、跨裝置上的最佳閱讀體驗與視覺一致性。
          </p>
          <div className="flex flex-col gap-4 border-t border-[rgba(83,71,168,0.05)] pt-8">
            <p className="font-brand text-[64px] font-black leading-none tracking-[-2px] text-(--text-secondary)">
              Headline 1
            </p>
            <p className="text-[32px] text-(--text-secondary)">Subtitle 1</p>
            <p className="text-lg text-(--text-secondary)">Body text specimen</p>
          </div>
        </CardShell>
      </StaggerItem>

      {/* Column 2: component logic (dark) + accessibility */}
      <StaggerItem className="flex flex-col gap-6">
        {/* 這塊是圖片的襯底（圖只有 60% 不透明），不是會跟著主題走的面板；吃標題色的話
            深色模式會翻成淡紫，整張圖被洗白。 */}
        {/* 圓角跟 Card 一樣（rounded-xl = 24）：這兩塊不是 Card —— 一塊是整張
            圖、一塊是品牌色的面 —— 但它們跟那四張卡排在同一個格線上，圓角不同
            會像是兩套東西湊在一起。 */}
        <Link
          href="/foundations/spacing"
          className="relative block h-125 overflow-hidden rounded-xl bg-[#2d2463]"
        >
          <div className="absolute inset-0 opacity-60">
            <Image
              src="/brand/component-logic.png"
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[rgba(83,71,168,0.8)] mix-blend-hue" />
          </div>
          {/* spec-exempt（色碼）：跟上面那塊襯底同一個理由 —— 原本這條漸層的底
              吃 --fc-sidebar-heading，深色模式它是 --brand-active-tint（淡紫），
              於是卡片下半整片翻亮，壓在上面的白字讀不出來。這是圖上的情境色，
              兩個主題同值。 */}
          <div className="absolute inset-0 flex flex-col items-start justify-end bg-linear-to-t from-[#2d2463] via-[rgba(45,36,99,0.4)] via-50% to-[rgba(45,36,99,0)] p-10">
            <h3 className="text-[32px] leading-10 text-white">可擴展的組件邏輯</h3>
            <p className="max-w-md pt-4 text-lg leading-7 text-[rgba(245,244,250,0.8)]">
              深入組件底層結構，定義嚴謹的空間與樣式變數，透過模組化的建構邏輯，為多品牌產品提供穩固且具備高度擴展性的介面基石。
            </p>
          </div>
        </Link>

        <CardShell>
          <h3 className="text-2xl leading-8 text-(--text-primary)">
            <CardLink href="/foundations/accessibility">全方位包容性</CardLink>
          </h3>
          <p className="text-base leading-6.5 text-(--text-secondary)">
            將國際無障礙標準 WCAG 2.1 融入核心結構，讓每一位使用者都能享受到流暢且高品質的產品體驗。
          </p>
        </CardShell>
      </StaggerItem>

      {/* Column 3: cross-brand component library + changelog */}
      <StaggerItem className="flex flex-col gap-6">
        <CardShell>
          <h3 className="text-2xl leading-8 text-(--text-primary)">
            <CardLink href="/components/button">跨品牌組件庫</CardLink>
          </h3>
          <p className="text-base leading-6.5 text-(--text-secondary)">
            收錄 {COMPONENT_COUNT} 個功能性 UI 零件，透過 Design Tokens 實現跨品牌風格的瞬間轉換，無縫適配您的產品線。
          </p>
          {/* 原本這裡是三個標籤（Tokens / Atomic Design / Variable Mapping）——
              好看，但沒有任何東西撐著它們。換成五個分類各自的數量：同一份清單算
              出來的，跟左邊那條側邊欄永遠對得上，而且把上面那個 44 拆開來給人看，
              讀者看到的是這個庫的形狀，不是一個要相信的數字。 */}
          <div className="flex flex-wrap gap-2 pt-2">
            {COMPONENT_GROUPS.map((group) => (
              <Badge
                key={group.key}
                variant="primary"
                tone="soft"
                size="sm"
                shape="square"
                className="gap-1.5"
              >
                {group.label}
                <span className="font-bold tabular-nums opacity-70">{group.items.length}</span>
              </Badge>
            ))}
          </div>
        </CardShell>

        <div
          className="flex min-h-105 flex-1 flex-col justify-between rounded-xl p-10 shadow-[0_20px_25px_-5px_rgba(83,71,168,0.2),0_8px_10px_-6px_rgba(83,71,168,0.2)]"
          style={{
            // spec-exempt（色碼）：品牌色的卡片，兩個主題同值。--fc-sidebar-heading
            // 在深色是淡紫，這條漸層會從品牌紫刷成一張淺色卡，白字整個消失。
            backgroundImage: "linear-gradient(151deg, var(--brand-syncrobotic) 47.653%, #2d2463 99.654%)",
          }}
        >
          <div className="flex flex-col gap-6 pb-8">
            <h2 className="text-[32px] leading-9 text-white">近期更新紀錄</h2>
            <p className="text-base leading-6.5 text-white/80">
              我們專注於打磨產品的每一個技術細節，透過持續的迭代與優化，確保您在開發過程中始終擁有穩定、流暢的體驗。
            </p>
          </div>

          <div className="flex flex-col gap-6">
            {changelog.map((entry, index) => (
              <div
                key={entry.version}
                className={
                  index === 0
                    ? "flex flex-col gap-2 border-b border-white/10 pb-6"
                    : "flex flex-col gap-2 pb-2"
                }
              >
                <div className="font-sans flex items-center gap-3">
                  <Badge
                    size="sm"
                    shape="square"
                    className={cn(
                      "normal-case",
                      index === 0 ? "bg-white text-(--brand-syncrobotic)" : "bg-white/20 text-white",
                    )}
                  >
                    {entry.version}
                  </Badge>
                  <span className="text-[10px] text-white/70">{entry.date}</span>
                </div>
                <p className="text-lg leading-7 text-white">{entry.title}</p>
              </div>
            ))}

            {/* 本來是一顆沒有 onClick 也沒有 href 的 <button> —— 看得到、按不動。 */}
            <Button
              asChild
              variant="secondary"
              className="w-fit border-white/20 bg-white/5 text-white/90 hover:bg-white/10 hover:text-white"
            >
              <Link href="/changelog">
                看看我們改了什麼
                <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </StaggerItem>
    </Stagger>
  );
}
