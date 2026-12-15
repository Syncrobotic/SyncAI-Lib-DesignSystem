import { TierBadge } from "@/registry/syncai/ui/tier-badge";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2678:255 — Tier Badge（2678:416）：tier T0–T3 × compact。 */

const TIERS = ["T0", "T1", "T2", "T3"] as const;

function TiersDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {TIERS.map((t) => (
        <TierBadge key={t} tier={t} />
      ))}
    </div>
  );
}

function CompactDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {TIERS.map((t) => (
        <TierBadge key={t} tier={t} compact />
      ))}
    </div>
  );
}

export default function TierBadgePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Tier Badge</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Tier Badge 用一個等寬代碼加上名稱標出授權或部署的層級，因為層級不是健康狀態，所以刻意不用紅黃綠，T0 是灰底，T1 是品牌淡底，T2 和 T3 改用外框，越往後限制越多。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Tiers"
            code={`<TierBadge tier="T0" />\n<TierBadge tier="T1" />\n<TierBadge tier="T2" />\n<TierBadge tier="T3" />`}
            codeFooter="高 24、圓角 4、12 Medium，代碼用等寬字。不給名稱就用預設：Commercial、Non-commercial、Restricted、On-premises only。"
          >
            <PreviewPanel>
              <TiersDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <TiersDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Compact"
            code={`<TierBadge tier="T2" compact />`}
            codeFooter="只顯示代碼，用在表格這類擠的地方。名稱還在，螢幕閱讀器會讀出來，滑鼠停上去也看得到。"
          >
            <PreviewPanel>
              <CompactDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <CompactDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["TierBadge"]} />
      </Reveal>
    </div>
  );
}
