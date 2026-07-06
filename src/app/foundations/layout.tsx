import { SiteNav } from "@/components/home/site-nav";
import { SiteFooter } from "@/components/home/site-footer";
import { FoundationsSidebar } from "@/components/foundations/sidebar";

export default function FoundationsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--fc-page-bg)]">
      <SiteNav />
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 items-start">
        <FoundationsSidebar />
        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-[1024px] px-8 py-16 sm:px-12">{children}</div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
