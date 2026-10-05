import { COMPONENT_GROUPS } from "@/components/components/component-pages";
import { VARIANT_OPTION_COUNT } from "@/components/components/component-stats";
import { ComponentPreview } from "@/components/components/overview-previews";
import { OverviewCard } from "@/components/components/overview-card";
import { VariantCount } from "@/components/components/variant-count";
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

export default function ComponentsOverviewPage() {
  const total = COMPONENT_GROUPS.reduce((n, group) => n + group.items.length, 0);

  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Components
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            提供 {total} 個現代化元件，劃分為 {COMPONENT_GROUPS.length} 大核心類別，並擴展出 {VARIANT_OPTION_COUNT}{" "}
            種狀態變體，卡片預覽採用漸進式揭露設計，展示最經典的預設型態，點擊即可進入詳情頁，探索完整 States、API
            與程式碼範例。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-14">
        {COMPONENT_GROUPS.map((group) => (
          <Reveal key={group.key}>
            <section className="flex flex-col gap-4">
              {/* 類別名稱與總數。數字是查 component-pages.ts 當場算的，不是
                  手寫的 —— 手寫的那一刻就開始等著過期。 */}
              <div className="flex items-baseline justify-between gap-3 border-b border-(--fc-section-rule) pb-2">
                <h2 className="flex items-center gap-2 font-sans text-xl/[normal] font-bold tracking-[-0.02px] text-(--fc-brand-ink)">
                  <group.icon className="size-5 shrink-0" aria-hidden="true" />
                  {group.label}
                </h2>
                <span className="font-sans text-sm text-(--text-secondary)">{group.items.length} 個</span>
              </div>

              <ScrollTrack label={group.label}>
                {group.items.map((item, index) => (
                  <OverviewCard
                    key={item.slug}
                    label={item.label}
                    href={`/components/${item.slug}`}
                    preview={<ComponentPreview label={item.label} />}
                    meta={<VariantCount item={item} />}
                    index={index}
                  />
                ))}
              </ScrollTrack>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
