import { SiteFooter } from "@/components/home/site-footer";
import { SiteNav } from "@/components/home/site-nav";
import { Card } from "@/registry/syncai/ui/card";

/* 三張獨立頁（隱私權、服務條款、更新紀錄）共用的殼：站台的頁首頁尾、832 的量測
 * 線、標題在卡片外、內容落在一張 Card 上。標題底下不放副標 —— 條文自己的第一節
 * 就是開場，再加一句說明只是把同一件事說兩次。
 *
 * flex-1 是必要的：外層是 justify-between，main 不撐開的話短內容會浮在頁面中間。 */
export function ProsePage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--fc-page-bg)]">
      <SiteNav />

      <main className="mx-auto flex w-full max-w-[832px] flex-1 flex-col gap-8 px-5 pt-16 pb-24 sm:px-12 sm:pt-24">
        <h1 className="font-brand text-[44px] leading-[1.1] font-medium tracking-[-1.2px] text-(--text-primary)">
          {title}
        </h1>

        <Card className="gap-8 p-8 sm:p-10">{children}</Card>
      </main>

      <SiteFooter />
    </div>
  );
}

/** 條文的一節：小標加內文。 */
export function ProseSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold text-(--text-primary)">{title}</h2>
      <div className="flex flex-col gap-3 text-base leading-7 text-(--text-secondary)">{children}</div>
    </section>
  );
}
