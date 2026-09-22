import { SiteNav } from "@/components/home/site-nav";
import { SiteFooter } from "@/components/home/site-footer";
import { PatternsSidebar } from "@/components/patterns/sidebar";

export default function PatternsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--fc-page-bg)]">
      <SiteNav />
      <div className="flex w-full flex-1 items-start">
        <PatternsSidebar />
        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-[1024px] px-8 pb-16">{children}</div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
