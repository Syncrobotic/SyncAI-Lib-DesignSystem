import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";

export function Hero() {
  return (
    <section className="relative isolate w-full overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 bottom-2 left-[27%] right-0 -z-10 overflow-hidden opacity-30 blur-2xl"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(38% 46% at 70% 30%, rgba(236,99,255,0.7) 0%, rgba(236,99,255,0) 60%), radial-gradient(34% 42% at 30% 72%, rgba(153,247,255,0.5) 0%, rgba(153,247,255,0) 62%)",
          }}
        />
      </div>

      <Stagger className="flex w-full flex-col items-start gap-6">
        <StaggerItem>
          <span className="font-sans inline-flex items-center gap-2 rounded-full border border-[rgba(83,71,168,0.2)] bg-[rgba(83,71,168,0.1)] px-3.5 py-1.5 text-[10px] font-bold tracking-[0.5px] text-[var(--fc-brand-ink)]">
            認識SYNCROBOTIC
            <ArrowRight className="size-2.5" aria-hidden="true" />
          </span>
        </StaggerItem>

        <StaggerItem className="w-full">
          {/* spec-exempt（字級）：首頁大標是展示級，字級表最大到 H1 64；
          這裡的 44 / 56 / 72 是跟著斷點長的一條自己的梯子。 */}
          <h1 className="font-brand w-full text-[44px] font-medium leading-[1.1] tracking-[-1.2px] text-(--text-primary) sm:text-[56px] sm:leading-[1.1] sm:tracking-[-1.5px] lg:text-[72px] lg:leading-22.5 lg:tracking-[-1.8px]">
            <span className="block">對接設計與開發：</span>
            <span className="block">
              <span className="bg-linear-to-r from-[var(--brand-syncrobotic)] to-[var(--brand-active-tint)] bg-clip-text text-transparent">
                SYNCROBOTIC團隊
              </span>
              <span className="text-(--text-primary)">的協作橋樑。</span>
            </span>
          </h1>
        </StaggerItem>

        <StaggerItem>
          <p className="max-w-3xl pt-2 text-lg leading-[1.6] text-(--text-secondary) sm:text-xl sm:leading-[32.5px]">
            建立跨品牌的開發準則，使 UI 組件與規範保持同步；省下重複操作的時間，將心力留給真正重要的產品創新。
          </p>
        </StaggerItem>

        <StaggerItem className="flex w-full flex-wrap items-start gap-4 pt-6">
          <Link
            href="/foundations/color"
            className="relative flex h-12 items-center justify-center overflow-hidden rounded-xl border border-[rgba(83,71,168,0.3)] px-6 text-base tracking-[1.4px] text-white shadow-[0_10px_30px_-10px_rgba(45,36,99,0.4)]"
            style={{
              backgroundImage:
                "linear-gradient(129deg, var(--brand-syncrobotic) 0%, var(--fc-eyebrow) 50%, var(--fc-sidebar-heading) 100%)",
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_1px_1px_rgba(255,255,255,0.2)]"
            />
            立即開始使用
          </Link>
          <Link
            href="/components/button"
            className="flex h-12 items-center justify-center rounded-xl border border-[rgba(83,71,168,0.2)] bg-[rgba(83,71,168,0.05)] px-6 text-base tracking-[1.4px] text-[var(--fc-eyebrow)] backdrop-blur-sm"
          >
            瀏覽組件庫
          </Link>
        </StaggerItem>
      </Stagger>
    </section>
  );
}
