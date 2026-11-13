import { Button } from "@/registry/syncai/ui/button";
import { Spinner } from "@/registry/syncai/ui/spinner";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* Spinner 在 Figma 沒有自己的畫面 —— 元件頁的側欄列了它，但沒有展開成一個
 * frame（Button 的 Loading 組合 41:848 直接內嵌一個轉圈的圖示）。所以它的幾何
 * 是跟著 Progress 的 CircularProgress 走的：同心圓軌加一段弧，從 -90 度起算，
 * 尺寸縮到可以塞進一行字或一顆按鈕裡。 */

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
const TONES = ["primary", "muted", "success", "warning", "error", "info"] as const;

function Label({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "font-sans text-[10px] tracking-[-0.45px]",
        dark ? "text-white/45" : "text-[var(--neutral-900)]/[0.58]",
      )}
    >
      {children}
    </span>
  );
}

function SizeDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex items-end gap-8">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-col items-center gap-4">
          <Spinner size={size} aria-label={size} />
          <Label dark={dark}>{size}</Label>
        </div>
      ))}
    </div>
  );
}

function ToneDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      {TONES.map((tone) => (
        <div key={tone} className="flex flex-col items-center gap-4">
          <Spinner tone={tone} aria-label={tone} />
          <Label dark={dark}>{tone}</Label>
        </div>
      ))}
    </div>
  );
}

function InContextDemo() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-4">
        <Button loading>送出中</Button>
        <Button variant="secondary">
          <Spinner size="sm" tone="current" aria-label="同步中" />
          背景同步中
        </Button>
      </div>
      <Spinner size="lg" label="讀取部署紀錄…" />
    </div>
  );
}

export default function SpinnerPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Spinner</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Spinner
            是系統中最小的等待訊號，用於無法預估完成時間的非同步操作，以品牌色的同心圓弧持續旋轉，在不佔據版面、不遮蔽內容的前提下，告訴使用者系統仍在運作，避免把一段未知的等待誤讀成畫面當掉。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Size"
            code={`<Spinner size="xs" />\n<Spinner size="sm" />\n<Spinner size="md" />\n<Spinner size="lg" />\n<Spinner size="xl" />`}
            codeFooter="線寬跟著尺寸等比例調整，不是把同一個環放大縮小 —— 那樣細線在小尺寸會糊掉。"
          >
            <PreviewPanel>
              <SizeDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SizeDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Tone"
            code={`<Spinner tone="primary" />\n<Spinner tone="muted" />\n<Spinner tone="success" />\n\n{/* 跟著周圍的文字顏色走 */}\n<span className="text-(--semantic-error)">\n  <Spinner tone="current" size="sm" aria-label="正在重試" />\n</span>`}
            codeFooter="顏色吃 currentColor，所以 tone 設成 current 會繼承外層的文字色，放進已經有顏色的區塊時不必再指定一次。"
          >
            <PreviewPanel>
              <ToneDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <ToneDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. In Context"
            code={`{/* 按鈕自己的 loading */}\n<Button loading>送出中</Button>\n\n{/* 按鈕沒有進入 loading，只是旁邊有背景工作 */}\n<Button variant="secondary">\n  <Spinner size="sm" tone="current" aria-label="同步中" />\n  背景同步中\n</Button>\n\n{/* 有說明文字時，名稱由文字承擔，不必再給 aria-label */}\n<Spinner size="lg" label="讀取部署紀錄…" />`}
            codeFooter="它是 role=status，環本身 aria-hidden；名稱由 label 或 aria-label 給，兩個都沒有時預設是 Loading。知道百分比就該換 Progress，在等一塊內容就該換 Skeleton。"
          >
            <PreviewPanel>
              <InContextDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <InContextDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Spinner"]} />
      </Reveal>
    </div>
  );
}
