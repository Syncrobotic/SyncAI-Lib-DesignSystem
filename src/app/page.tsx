import { SiteNav } from "@/components/home/site-nav";
import { Hero } from "@/components/home/hero";
import { BentoGrid } from "@/components/home/bento-grid";
import { SiteFooter } from "@/components/home/site-footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--fc-page-bg)]">
      <SiteNav />
      <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-20 px-6 pb-24 pt-16 sm:px-12 sm:pt-24">
        <Hero />
        <BentoGrid />
      </main>
      <SiteFooter />
    </div>
  );
}
