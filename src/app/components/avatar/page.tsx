import { Avatar, AvatarGroup } from "@/registry/syncai/ui/avatar";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* --------------------------------- Demo image sources --------------------------------- */
/* Stylized gradient "portrait" placeholders, inlined as SVG data URIs — no
   network fetch, so the doc page never depends on an external host. */

const GRADIENTS: [string, string][] = [
  ["#fda4af", "#f472b6"],
  ["#7dd3fc", "#38bdf8"],
  ["#86efac", "#22c55e"],
  ["#fcd34d", "#f59e0b"],
  ["#c4b5fd", "#8b5cf6"],
];

function photoSrc(seed: number) {
  const [from, to] = GRADIENTS[seed % GRADIENTS.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${from}'/><stop offset='1' stop-color='${to}'/></linearGradient></defs><rect width='128' height='128' fill='url(#g)'/><circle cx='64' cy='50' r='22' fill='rgba(255,255,255,0.55)'/><path d='M20 118c6-28 30-42 44-42s38 14 44 42' fill='rgba(255,255,255,0.55)'/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function Label({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "font-ui text-[9.6px] tracking-[0.96px] uppercase",
        dark ? "text-(--neutral-400)" : "text-(--fc-body)/80",
      )}
    >
      {children}
    </span>
  );
}

/* --------------------------------------- 01. Sizing --------------------------------------- */

const sizes = [
  { size: "xs" as const, label: "XS · 24px" },
  { size: "sm" as const, label: "SM · 32px" },
  { size: "md" as const, label: "MD · 40px" },
  { size: "lg" as const, label: "LG · 56px" },
  { size: "xl" as const, label: "XL · 80px" },
];

function SizingDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex items-end gap-6">
      {sizes.map((s) => (
        <div key={s.size} className="flex flex-col items-center gap-3">
          <Avatar size={s.size} src={photoSrc(1)} alt="示範頭像" />
          <Label dark={dark}>{s.label}</Label>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------- 02. Image / Initials / Icon -------------------------------- */

function FallbackDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <div className="flex flex-col items-center gap-3">
        <Avatar size="lg" src={photoSrc(2)} alt="王小明" />
        <Label dark={dark}>Image</Label>
      </div>
      <div className="flex flex-col items-center gap-3">
        <Avatar size="lg" initials="王小" />
        <Label dark={dark}>Initials</Label>
      </div>
      <div className="flex flex-col items-center gap-3">
        <Avatar size="lg" />
        <Label dark={dark}>Icon</Label>
      </div>
    </div>
  );
}

/* --------------------------------------- 03. Status --------------------------------------- */

const statuses = [
  { status: "online" as const, label: "Online" },
  { status: "away" as const, label: "Away" },
  { status: "busy" as const, label: "Busy" },
  { status: "offline" as const, label: "Offline" },
];

function StatusDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      {statuses.map((s) => (
        <div key={s.status} className="flex flex-col items-center gap-3">
          <Avatar size="lg" src={photoSrc(3)} alt={s.label} status={s.status} />
          <Label dark={dark}>{s.label}</Label>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------- 04. Shapes --------------------------------------- */

function ShapesDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex items-start gap-10">
      <div className="flex flex-col items-center gap-3">
        <Avatar size="xl" shape="circle" src={photoSrc(4)} alt="Circle" />
        <Label dark={dark}>Circle</Label>
      </div>
      <div className="flex flex-col items-center gap-3">
        <Avatar size="xl" shape="square" src={photoSrc(0)} alt="Rounded square" />
        <Label dark={dark}>Rounded Square</Label>
      </div>
      <div className="flex flex-col items-center gap-3">
        <Avatar size="xl" shape="square" initials="SR" />
        <Label dark={dark}>Rounded Square</Label>
      </div>
    </div>
  );
}

/* ------------------------------------- 05. Avatar Group ------------------------------------- */

function AvatarGroupDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-3">
        <AvatarGroup max={4}>
          <Avatar src={photoSrc(0)} alt="成員 1" />
          <Avatar src={photoSrc(1)} alt="成員 2" />
          <Avatar src={photoSrc(2)} alt="成員 3" />
          <Avatar src={photoSrc(3)} alt="成員 4" />
          <Avatar src={photoSrc(4)} alt="成員 5" />
          <Avatar initials="WX" alt="成員 6" />
        </AvatarGroup>
        <Label dark={dark}>Max 4 + overflow</Label>
      </div>
      <div className="flex flex-col items-center gap-3">
        <AvatarGroup>
          <Avatar size="sm" initials="AB" />
          <Avatar size="sm" initials="CD" />
          <Avatar size="sm" src={photoSrc(2)} alt="成員" />
        </AvatarGroup>
        <Label dark={dark}>No overflow</Label>
      </div>
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function AvatarPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Avatar</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Avatar</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Avatar
            用於代表使用者或實體的視覺化肖像，於圖片載入前或載入失敗時，自動退回至姓名縮寫或通用圖示，提供五種尺寸、圓形／圓角方形兩種形狀，並可疊加狀態圓點標示在線狀態。多個
            Avatar 亦可組成 AvatarGroup 重疊堆疊，超出上限的成員將收合為「+N」提示。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Sizing"
            code={`<Avatar size="xs" src="/avatar.jpg" />\n<Avatar size="sm" src="/avatar.jpg" />\n<Avatar size="md" src="/avatar.jpg" />\n<Avatar size="lg" src="/avatar.jpg" />\n<Avatar size="xl" src="/avatar.jpg" />`}
          >
            <PreviewPanel>
              <SizingDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <SizingDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Image / Initials / Icon Fallback"
            code={`<Avatar src="/avatar.jpg" alt="王小明" />\n<Avatar initials="王小" />\n<Avatar />`}
          >
            <PreviewPanel>
              <FallbackDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <FallbackDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Status"
            code={`<Avatar src="/avatar.jpg" status="online" />\n<Avatar src="/avatar.jpg" status="away" />\n<Avatar src="/avatar.jpg" status="busy" />\n<Avatar src="/avatar.jpg" status="offline" />`}
          >
            <PreviewPanel>
              <StatusDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <StatusDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Shapes"
            code={`<Avatar shape="circle" src="/avatar.jpg" />\n<Avatar shape="square" src="/avatar.jpg" />\n<Avatar shape="square" initials="SR" />`}
          >
            <PreviewPanel>
              <ShapesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <ShapesDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Avatar Group"
            code={`<AvatarGroup max={4}>\n  <Avatar src="/1.jpg" />\n  <Avatar src="/2.jpg" />\n  <Avatar src="/3.jpg" />\n  <Avatar src="/4.jpg" />\n  <Avatar src="/5.jpg" />\n  <Avatar initials="WX" />\n</AvatarGroup>`}
          >
            <PreviewPanel>
              <AvatarGroupDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <AvatarGroupDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
