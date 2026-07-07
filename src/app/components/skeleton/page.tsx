import { Skeleton } from "@/registry/syncai/ui/skeleton";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

function ShapeLabel({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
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

/* ------------------------------------- 01. Anatomy ------------------------------------- */

function AnatomyDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col items-center gap-10">
      <div className="flex items-start gap-16">
        <div className="flex flex-col items-center gap-6">
          <Skeleton className="size-24 rounded-full" />
          <ShapeLabel dark={dark}>Circle</ShapeLabel>
        </div>
        <div className="flex w-48 flex-col gap-4 pt-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-36" />
          <ShapeLabel dark={dark}>Text Lines</ShapeLabel>
        </div>
      </div>
      <div className="flex flex-col items-center gap-6">
        <Skeleton className="h-24 w-40" />
        <ShapeLabel dark={dark}>Block</ShapeLabel>
      </div>
    </div>
  );
}

/* ------------------------------------ 02. Use Cases ------------------------------------ */

const listRows = [
  { title: "50px", subtitle: "100px" },
  { title: "66.66px", subtitle: "50px" },
  { title: "40px", subtitle: "66.66px" },
];

function ListItemSkeleton({
  dark,
  titleWidth,
  subtitleWidth,
}: {
  dark?: boolean;
  titleWidth: string;
  subtitleWidth: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full items-center gap-4 rounded-xl p-4.25",
        dark
          ? "border border-white/5 bg-[#0f172a] shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)]"
          : "border border-primary/20 bg-primary/5",
      )}
    >
      <Skeleton className="size-12 rounded-xl" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3 rounded-sm" style={{ width: titleWidth }} />
        <Skeleton className="h-2 rounded-sm" style={{ width: subtitleWidth }} />
      </div>
      <Skeleton className="h-6 w-16 rounded-full" />
    </div>
  );
}

function UseCasesDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-4">
      {listRows.map((row) => (
        <ListItemSkeleton key={row.title + row.subtitle} dark={dark} titleWidth={row.title} subtitleWidth={row.subtitle} />
      ))}
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function SkeletonPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Skeleton</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Skeleton</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Skeleton
            用於在頁面資料尚未載入完全時，預先展示內容的粗略結構佈局，透過與真實組件高度相似的幾何形狀與動態漸層光暈，提供流暢的載入過渡體驗，從而降低等待的焦慮感。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Anatomy"
            code={`<Skeleton className="size-24 rounded-full" />       {/* circle */}\n<Skeleton className="h-4 w-full" />                  {/* text line */}\n<Skeleton className="h-4 w-36" />                    {/* text line */}\n<Skeleton className="h-24 w-40" />                   {/* block */}`}
          >
            <PreviewPanel>
              <AnatomyDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <AnatomyDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Use Cases"
            code={`<div className="flex items-center gap-4 rounded-xl border p-4.25">\n  <Skeleton className="size-12 rounded-xl" />\n  <div className="flex flex-1 flex-col gap-2">\n    <Skeleton className="h-3 w-12.5" />\n    <Skeleton className="h-2 w-25" />\n  </div>\n  <Skeleton className="h-6 w-16 rounded-full" />\n</div>`}
          >
            <PreviewPanel>
              <UseCasesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <UseCasesDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
