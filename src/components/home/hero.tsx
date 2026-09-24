import Link from "next/link";
import { HeroLayer } from "@/components/home/hero-layer";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { FloatingLines } from "@/components/home/floating-lines";
import { Button } from "@/registry/syncai/ui/button";

export function Hero() {
  return (
    // overflow-x-clip 而不是 overflow-hidden：視差要把內容往下推，整個 hidden 會
    // 把推出去的那一截切掉。橫向仍然關著 —— 那才是會讓整頁橫捲的方向。
    <section className="relative isolate w-full overflow-x-clip">
      {/* 兩層都會動：外層是捲動視差，內層是自己那個 12 秒的飄。分兩層是因為兩者都
          要動 transform，疊在同一個元素上會互相覆蓋。
          背景落後 150、前景落後 90 —— 背景慢得比較多，才像它在更後面。 */}
      {/* 飄動的線取代原本那團柔光：同樣是背景、同樣吃視差，但它有輪廓，看得出在
          動。往左蓋過標題那一側會吃掉可讀性，所以跟柔光一樣只佔右邊那 73%，而且
          四邊都靠遮罩淡掉 —— 左邊淡得最多（那裡是標題），其餘
          三邊淡得少但不能沒有，不然線會在 hero 的邊界上被切出一條硬邊。 */}
      <HeroLayer
        lag={150}
        fadeFrom={0.75}
        fadeTo={0.1}
        scaleTo={1.12}
        className="pointer-events-none absolute inset-y-0 right-0 bottom-2 left-[27%] -z-10 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_26%),linear-gradient(to_left,transparent,#000_10%),linear-gradient(to_top,transparent,#000_22%),linear-gradient(to_bottom,transparent,#000_12%)]"
      >
        <FloatingLines className="absolute inset-0 size-full" />
      </HeroLayer>

      {/* 真正被看見的那一層：標題與按鈕有硬邊，相對於底下全速捲動的卡片，看得出來
          是兩層在動。 */}
      <HeroLayer lag={90} fadeTo={0.15}>
        <Stagger className="flex w-full flex-col items-start gap-6">
          <StaggerItem className="w-full">
            {/* spec-exempt（字級）：首頁大標是展示級，字級表最大到 H1 64；
            這裡的 44 / 56 / 72 是跟著斷點長的一條自己的梯子。 */}
            <h1 className="font-brand w-full text-[44px] font-medium leading-[1.1] tracking-[-1.2px] text-(--text-primary) sm:text-[56px] sm:leading-[1.1] sm:tracking-[-1.5px] lg:text-[72px] lg:leading-22.5 lg:tracking-[-1.8px]">
              <span className="block">對接設計與開發：</span>
              <span className="block">
                {/* 三段停靠點（重 → 輕 → 重）配 300% 的底圖寬度：亮帶只佔三分之一，
                    行程是字寬的兩倍，所以看得出是「一條帶子掃過」而不是整段一起變
                    色；bg-clip-text 讓它只在字裡面發生。 */}
                <span className="animate-hero-sweep bg-linear-to-r from-[var(--fc-hero-gradient-from)] via-[var(--fc-hero-gradient-to)] to-[var(--fc-hero-gradient-from)] bg-[length:300%_100%] bg-clip-text text-transparent">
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
            {/* 原本這兩顆是手刻的，主要那顆的漸層吃 --fc-eyebrow 與
                --fc-sidebar-heading —— 文件站的標題色，深色模式翻成淺階，整顆按鈕
                反白。Button 自己的漸層（--btn-gradient-primary）兩個模式同值。 */}
            <Button asChild size="lg">
              <Link href="/foundations/color">立即開始使用</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/components/button">瀏覽組件庫</Link>
            </Button>
          </StaggerItem>
        </Stagger>
      </HeroLayer>
    </section>
  );
}
