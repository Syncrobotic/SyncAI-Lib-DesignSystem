import { Avatar, AvatarGroup } from "@/registry/syncai/ui/avatar";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

function Label({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "font-sans text-[10px] leading-[13.5px] font-normal tracking-[-0.45px]",
        dark ? "text-white/45" : "text-[var(--neutral-900)]/58",
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------------- 01/02. Circle · Rounded Square ------------------------------- */

const sizes = [
  { size: "xs" as const, label: "XS" },
  { size: "sm" as const, label: "SM" },
  { size: "md" as const, label: "MD" },
  { size: "lg" as const, label: "LG" },
  { size: "xl" as const, label: "XL" },
];

function ShapeSizesDemo({ shape, dark }: { shape: "circle" | "square"; dark?: boolean }) {
  return (
    <div className="flex items-end gap-6">
      {sizes.map((s) => (
        <div key={s.size} className="flex flex-col items-center gap-3">
          <Avatar size={s.size} shape={shape} initials="JD" />
          <Label dark={dark}>{s.label}</Label>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------- 03. Icon ---------------------------------------- */

function IconDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-col gap-8">
      {(["circle", "square"] as const).map((shape) => (
        <div key={shape} className="flex flex-col gap-3">
          <Label dark={dark}>{shape === "circle" ? "Circle" : "Rounded"}</Label>
          <div className="flex items-end gap-6">
            {sizes.map((s) => (
              <div key={s.size} className="flex flex-col items-center gap-3">
                <Avatar size={s.size} shape={shape} />
                <Label dark={dark}>{s.label}</Label>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------- 04. Status icon ------------------------------------- */

const statuses = [
  { status: "online" as const, label: "Online" },
  { status: "busy" as const, label: "Busy" },
  { status: "away" as const, label: "Away" },
  { status: "offline" as const, label: "Offline" },
];

function StatusIconDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <Label dark={dark}>Status States · MD</Label>
      <div className="flex flex-wrap items-start gap-8">
        {statuses.map((s) => (
          <div key={s.status} className="flex flex-col items-center gap-3">
            <Avatar initials="SY" status={s.status} />
            <Label dark={dark}>{s.label}</Label>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------- 05. Avatar Group ------------------------------------- */

function AvatarGroupDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <Label dark={dark}>Count Variants · MD</Label>
      <div className="flex flex-wrap items-center gap-10">
        <AvatarGroup>
          <Avatar initials="SY" />
          <Avatar initials="AB" className="[--avatar-fallback-bg:var(--brand-active)]" />
        </AvatarGroup>
        <AvatarGroup>
          <Avatar initials="SY" />
          <Avatar initials="AB" className="[--avatar-fallback-bg:var(--brand-active)]" />
          <Avatar initials="KL" className="[--avatar-fallback-bg:var(--brand-syncrobotic)]" />
        </AvatarGroup>
        <AvatarGroup max={3}>
          <Avatar initials="SY" />
          <Avatar initials="AB" className="[--avatar-fallback-bg:var(--brand-active)]" />
          <Avatar initials="KL" className="[--avatar-fallback-bg:var(--brand-syncrobotic)]" />
          <Avatar initials="MN" />
          <Avatar initials="PQ" />
          <Avatar initials="WX" />
        </AvatarGroup>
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Avatar</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Avatar
            用於視覺化呈現使用者或實體個人識別的原子級元件，支援遠端圖片、文字縮寫或預設圖示三種風格，可與狀態徽章靈活組合，旨在不佔用多餘版面的前提下，直覺表達使用者的身份特徵與即時在線狀態。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection title="01. Circle" code={`<Avatar size="md" shape="circle" initials="JD" />`}>
            <PreviewPanel>
              <ShapeSizesDemo shape="circle" />
            </PreviewPanel>
            <PreviewPanel dark>
              <ShapeSizesDemo shape="circle" dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="02. Rounded Square" code={`<Avatar size="md" shape="square" initials="JD" />`}>
            <PreviewPanel>
              <ShapeSizesDemo shape="square" />
            </PreviewPanel>
            <PreviewPanel dark>
              <ShapeSizesDemo shape="square" dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="03. Icon" code={`<Avatar size="md" />\n<Avatar size="md" shape="square" />`}>
            <PreviewPanel>
              <IconDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <IconDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="04. Status icon" code={`<Avatar initials="SY" status="online" />\n<Avatar initials="SY" status="busy" />\n<Avatar initials="SY" status="away" />\n<Avatar initials="SY" status="offline" />`}>
            <PreviewPanel>
              <StatusIconDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <StatusIconDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection title="05. Avatar Group" code={`<AvatarGroup max={3}>\n  <Avatar initials="SY" />\n  <Avatar initials="AB" />\n  <Avatar initials="KL" />\n  <Avatar initials="MN" />\n</AvatarGroup>`}>
            <PreviewPanel>
              <AvatarGroupDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <AvatarGroupDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Avatar", "AvatarGroup"]} />
      </Reveal>
    </div>
  );
}
