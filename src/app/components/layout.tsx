import { SiteNav } from "@/components/home/site-nav";
import { SiteFooter } from "@/components/home/site-footer";
import { ComponentsSidebar } from "@/components/components/sidebar";

export default function ComponentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--fc-page-bg)]">
      <SiteNav />
      <div className="flex w-full flex-1 items-start">
        <ComponentsSidebar />
        <main className="min-w-0 flex-1">
          {/* 手機上 32 的留白等於把 390 的畫面砍掉 64 —— 示範框只剩 244，一條
              頁首、一張表格都裝不下。窄螢幕收到 20。 */}
          <div className="mx-auto max-w-[1024px] px-5 pb-16 sm:px-8">{children}</div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
