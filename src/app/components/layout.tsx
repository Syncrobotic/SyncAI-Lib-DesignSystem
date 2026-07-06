import { SiteNav } from "@/components/home/site-nav";
import { SiteFooter } from "@/components/home/site-footer";
import { ComponentsSidebar } from "@/components/components/sidebar";

export default function ComponentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--fc-page-bg)]">
      <SiteNav />
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 items-start">
        <ComponentsSidebar />
        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-[1024px] px-8 py-16 sm:px-12">{children}</div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
