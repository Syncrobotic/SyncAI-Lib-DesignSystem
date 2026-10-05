import { OverviewCard } from "@/components/components/overview-card";
import { TemplatePreview } from "@/components/templates/template-previews";
import { TEMPLATE_PAGES, TEMPLATE_VIEW_COUNT } from "@/components/templates/templates";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Templates 總覽 —— 導覽列的 Templates 指到這裡。這個位置原本是一個轉址，直接
 * 把人丟到第一個範本。
 *
 * 跟另外兩個總覽頁的差別有兩個。
 *
 * 一是沒有分類：templates.ts 是一份平的清單，七個範本之間沒有家族或群組可言，
 * 所以這一頁只有一格格線，沒有區段抬頭。真要分，那是資料的事，不是這一頁自己
 * 編一套出來。
 *
 * 二是卡片比較高：範本本來就是一整頁，縮圖要接近頁面的比例才看得出它是哪一頁，
 * 一列兩個加上較高的卡，縮圖才有空間放真的元件而不是一堆灰條。
 * ------------------------------------------------------------------------- */

export default function TemplatesOverviewPage() {
  return (
    <div className="mx-auto flex max-w-[1024px] flex-col gap-12 px-5 pt-8 pb-16 sm:px-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Templates
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            涵蓋 {TEMPLATE_PAGES.length} 種高頻業務情境與 {TEMPLATE_VIEW_COUNT}{" "}
            款完整頁面檢視，無縫整合 Foundations、Components 與
            Patterns，提供可以直接作為產品開發起點的完整佈局，大幅縮短從原型設計到生產線上線的週期。
          </p>
        </header>
      </Reveal>

      {/* 一列兩個。範本的縮圖要有頁面的樣子，三欄會把它壓成一條細長的帶子。 */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {TEMPLATE_PAGES.map((page, index) => (
          <OverviewCard
            key={page.slug}
            layout="grid"
            heightClass="h-[320px]"
            label={page.label}
            href={`/templates/${page.slug}`}
            preview={<TemplatePreview slug={page.slug} label={page.label} />}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
