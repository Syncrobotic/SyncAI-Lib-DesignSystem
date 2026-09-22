import Link from "next/link";
import { Compass, ArrowRight } from "lucide-react";
import { SiteNav } from "@/components/home/site-nav";
import { SiteFooter } from "@/components/home/site-footer";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/registry/syncai/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--fc-page-bg)]">
      <SiteNav />

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 items-center justify-center px-6 py-24 sm:px-12">
        <Reveal className="relative isolate flex w-full max-w-2xl flex-col items-center overflow-hidden text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-24 -z-10 flex justify-center opacity-40 blur-2xl"
          >
            <div
              className="h-72 w-full max-w-xl"
              style={{
                backgroundImage:
                  "radial-gradient(38% 46% at 50% 30%, rgba(236,99,255,0.6) 0%, rgba(236,99,255,0) 60%), radial-gradient(34% 42% at 65% 60%, rgba(153,247,255,0.5) 0%, rgba(153,247,255,0) 62%)",
              }}
            />
          </div>

          <div className="flex size-20 items-center justify-center rounded-lg border border-[rgba(83,71,168,0.15)] bg-[rgba(83,71,168,0.08)] text-[var(--brand-syncrobotic)]">
            <Compass className="size-9" aria-hidden="true" />
          </div>

          {/* spec-exempt（字級）：404 這個數字是圖形，不是標題。 */}
          <p className="font-brand mt-8 text-[96px] font-medium leading-none tracking-[-2px] sm:text-[128px]">
            <span className="bg-linear-to-r from-[var(--brand-syncrobotic)] to-[var(--brand-active-tint)] bg-clip-text text-transparent">
              404
            </span>
          </p>

          <h1 className="font-brand mt-4 text-[32px] font-medium leading-tight tracking-[-0.6px] text-[var(--neutral-700)] sm:text-[40px]">
            找不到這個頁面
          </h1>

          <p className="mt-4 max-w-md text-lg leading-[1.6] text-[var(--neutral-600)]">
            你要找的頁面不存在，可能已被移除，或者這個組件正在建置中。請回到首頁，或到 Foundations 逛逛已經完工的內容。
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/">回到首頁</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/foundations">
                瀏覽 Foundations
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </main>

      <SiteFooter />
    </div>
  );
}
