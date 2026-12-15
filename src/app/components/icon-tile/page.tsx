import { Activity } from "lucide-react";
import { IconTile } from "@/registry/syncai/ui/icon-tile";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2675:2 — 01 Variants（2675:315）與 02 With status dot（2678:252）。 */

const SIZES = ["sm", "md", "lg", "xl"] as const;
const TONES = ["neutral", "muted", "warning", "danger"] as const;

function VariantsDemo() {
  return (
    <div className="flex flex-col gap-6">
      {TONES.map((tone) =>
        (["square", "circle"] as const).map((shape) => (
          <div key={`${tone}-${shape}`} className="flex items-center gap-6">
            {SIZES.map((size) => (
              <IconTile key={size} tone={tone} shape={shape} size={size}>
                <Activity />
              </IconTile>
            ))}
          </div>
        )),
      )}
    </div>
  );
}

function DotDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {(["neutral", "warning", "danger"] as const).map((tone) => (
        <div key={tone} className="flex items-center gap-4">
          <IconTile tone={tone} dot>
            <Activity />
          </IconTile>
          <IconTile tone={tone} size="lg" dot>
            <Activity />
          </IconTile>
        </div>
      ))}
    </div>
  );
}

export default function IconTilePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Icon Tile</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Icon Tile 是放圖示的淡色底塊，用在清單項目、卡片標題與導覽選單前面，讓圖示有一致的大小與份量；色調表示類別或嚴重程度，角落的狀態點表示有新動靜。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Variants"
            code={`<IconTile tone="neutral" size="md">\n  <Activity />\n</IconTile>\n\n{/* tone：neutral / muted / warning / danger */}\n{/* size：sm 32 / md 40 / lg 48 / xl 64 */}\n<IconTile tone="danger" shape="circle" size="xl">\n  <Activity />\n</IconTile>`}
            codeFooter="sm、md、lg 圓角 8，xl 圓角 16，circle 全圓；圖示依序是 16、20、24、24。neutral 是品牌淡色，muted 是 Item 與導覽選單用的灰。"
          >
            <PreviewPanel>
              <VariantsDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <VariantsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. With status dot"
            code={`<IconTile tone="warning" dot>\n  <Activity />\n</IconTile>`}
            codeFooter="狀態點壓在右上角，外圈一圈表面色把它從底塊切開；在圓形上會往內收到圓邊上。"
          >
            <PreviewPanel>
              <DotDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <DotDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["IconTile"]} />
      </Reveal>
    </div>
  );
}
