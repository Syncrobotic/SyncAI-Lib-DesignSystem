import { OverviewCard } from "@/components/components/overview-card";
import { PatternPreview } from "@/components/patterns/pattern-previews";
import { PATTERN_PAGES } from "@/components/patterns/patterns";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Patterns 總覽 —— 導覽列的 Patterns 指到這裡。這個位置原本是一個轉址，直接把
 * 人丟到第一個家族，所以「這一區有哪些組合」從來沒有被回答過。
 *
 * 版型跟元件總覽同一套（同一張卡、同一條捲軌），因為兩邊問的是同一個問題：這
 * 一區裡有什麼。差別在卡片裡畫什麼 —— 元件卡片放一個元件的預設型態，而一個
 * pattern 不是一個元件，它是「哪幾個元件一起解決哪一件事」，所以放的是那個組
 * 合縮到最小的樣子。
 *
 * 一個家族是一條捲軌，卡片是它底下的組合，連結帶錨點直接落在那一段上。清單與
 * 數字都從 patterns.ts 當場算，側邊欄與站台搜尋讀的是同一份。
 * ------------------------------------------------------------------------- */

export default function PatternsOverviewPage() {
  const families = PATTERN_PAGES.filter((page) => page.ready);
  const total = families.reduce((n, page) => n + page.sections.length, 0);

  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Patterns
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            {total} 個組合，分成 {families.length} 個家族。一個 pattern 不是一個元件，而是「哪幾個元件一起解決哪一件事」——
            所以它站在 Components（一個東西與它的所有狀態）與 Templates（一整頁）之間。點一張卡片就直接落在那一段上。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-14">
        {families.map((page) => (
          <Reveal key={page.slug}>
            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-(--fc-section-rule) pb-2">
                <h2 className="flex items-center gap-2 font-sans text-xl/[normal] font-bold tracking-[-0.02px] text-(--fc-brand-ink)">
                  <page.icon className="size-5 shrink-0" aria-hidden="true" />
                  {page.label}
                </h2>
                <span className="font-sans text-sm text-(--text-secondary)">{page.zh}</span>
                <span className="font-sans text-sm text-(--text-secondary)">{page.sections.length} 個</span>
              </div>

              {/* 格線而不是捲軌。一個家族最多五個組合，兩三排就看完了 —— 橫向
                  捲動是給四十幾個元件那種長列用的，在這裡只會把東西藏起來。
                  窄螢幕一欄，sm 兩欄，lg 三欄。 */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {page.sections.map((section, index) => {
                  const id = `${page.slug}/${section.slug}`;
                  return (
                    <OverviewCard
                      key={id}
                      layout="grid"
                      label={section.label}
                      caption={section.zh}
                      href={`/patterns/${page.slug}#${section.slug}`}
                      preview={<PatternPreview id={id} label={section.label} />}
                      index={index}
                    />
                  );
                })}
              </div>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
