import Link from "next/link";

import { COMPONENT_GROUPS } from "@/components/components/component-pages";
import { ComponentPreview } from "@/components/components/overview-previews";
import { ScrollTrack } from "@/components/components/scroll-track";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * 元件總覽 —— Components 這一區的門面，導覽列的 Components 指到這裡。
 *
 * 要回答的問題只有一個：「這個系統裡有什麼？」所以一個元件只畫一次，而且只畫
 * 預設型態。變體、狀態、API 都在各自的元件頁上，這一頁不重複它們 —— 一頁把 44
 * 個元件的所有變體攤開來，讀者會先放棄。
 *
 * 分類與順序從 component-pages.ts 來，側邊欄與站台搜尋讀的是同一份。總覽頁自己
 * 再寫一份清單的話，加一個元件就會有一邊漏掉。
 *
 * 每一類是一條橫向捲軌而不是換行的格線：格線會把「導航有 9 個」變成兩列高高低
 * 低的區塊，分類之間的比重就看不出來了。一類一行，橫著看完，跟目錄的形狀一致。
 * ------------------------------------------------------------------------- */

function ComponentCard({ label, slug }: { label: string; slug: string }) {
  return (
    <Link
      href={`/components/${slug}`}
      className={[
        "flex h-48 w-56 shrink-0 snap-start flex-col overflow-hidden rounded-xl",
        "border border-(--fc-hairline) bg-(--bg-surface)",
        "shadow-[0_1px_2px_0_rgba(0,0,0,0.06)]",
        // translate 在 Tailwind v4 是自己的屬性，不在 transform 底下 —— 過渡
        // 名單裡寫 transform 的話這個上浮永遠是瞬間完成的。
        "transition-[translate,border-color,box-shadow] duration-200 ease-standard",
        "hover:-translate-y-1 hover:border-(--fc-brand-ink)/40",
        "hover:shadow-[0_8px_16px_-6px_rgba(0,0,0,0.12)]",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
      ].join(" ")}
    >
      {/* 上半：元件本身。整張卡是連結，所以預覽不吃指標也不進無障礙樹 ——
          讀螢幕的人聽到的是元件名字，不是一個假的輸入框。 */}
      <div
        aria-hidden="true"
        className="pointer-events-none flex flex-1 items-center justify-center overflow-hidden p-3 select-none"
      >
        <ComponentPreview label={label} />
      </div>

      {/* 下半：英文名。一條細線把它和預覽分開，否則元件自己的邊框會跟名字黏成
          一塊，看起來像元件的一部分。 */}
      <div className="border-t border-(--fc-hairline) px-4 py-2.5">
        <span className="font-sans text-sm font-medium text-(--text-secondary)">{label}</span>
      </div>
    </Link>
  );
}

export default function ComponentsOverviewPage() {
  const total = COMPONENT_GROUPS.reduce((n, group) => n + group.items.length, 0);

  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Components
          </h1>
          <p className="max-w-[60ch] text-base leading-[1.6] text-(--fc-body)">
            {total} 個元件，分成五類。每張卡片只放該元件的預設型態 ——
            想看變體、狀態與完整的 API，點進去就是那一個元件自己的頁面。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-14">
        {COMPONENT_GROUPS.map((group) => (
          <Reveal key={group.key}>
            <section className="flex flex-col gap-4">
              {/* 類別名稱與總數。數字是查 component-pages.ts 當場算的，不是
                  手寫的 —— 手寫的那一刻就開始等著過期。 */}
              <div className="flex items-baseline gap-3 border-b border-(--fc-section-rule) pb-2">
                <h2 className="flex items-center gap-2 font-sans text-xl/[normal] font-bold tracking-[-0.02px] text-(--fc-brand-ink)">
                  <group.icon className="size-5 shrink-0" aria-hidden="true" />
                  {group.label}
                </h2>
                <span className="font-sans text-sm text-(--text-secondary)">{group.items.length} 個</span>
              </div>

              <ScrollTrack label={group.label}>
                {group.items.map((item) => (
                  <ComponentCard key={item.slug} label={item.label} slug={item.slug} />
                ))}
              </ScrollTrack>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
