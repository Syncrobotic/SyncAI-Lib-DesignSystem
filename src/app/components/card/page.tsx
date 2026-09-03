import Image from "next/image";
import { ArrowRight, VideoOff } from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
} from "@/registry/syncai/ui/card";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Input } from "@/registry/syncai/ui/input";
import { RadioGroup, RadioGroupItem } from "@/registry/syncai/ui/radio-group";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* --------------------------------- Demo thumbnail sources --------------------------------- */
/* Stylized abstract "device photo" placeholders, inlined as SVG data URIs —
   no network fetch, so the doc page never depends on an external host
   (mirrors the Avatar doc page's photoSrc convention). */

const THUMB_GRADIENTS: [string, string][] = [
  ["#3b2e8f", "#7b68ee"],
  ["#334155", "#64748b"],
  ["#1e293b", "#475569"],
  ["#2d2463", "#5347a8"],
];

function mediaThumb(seed: number) {
  const [from, to] = THUMB_GRADIENTS[seed % THUMB_GRADIENTS.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${from}'/><stop offset='1' stop-color='${to}'/></linearGradient></defs><rect width='64' height='64' fill='url(#g)'/><circle cx='46' cy='16' r='22' fill='rgba(255,255,255,0.08)'/><circle cx='12' cy='52' r='16' fill='rgba(255,255,255,0.06)'/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/* --------------------------------------- 01. Statistics --------------------------------------- */

const barData = [
  { label: "Jan", height: 23 },
  { label: "Feb", height: 31 },
  { label: "Mar", height: 39 },
  { label: "Apr", height: 47 },
  { label: "May", height: 54 },
];

function PeriodTabs({ dark }: { dark?: boolean }) {
  const inactive = dark ? "text-white/50" : "text-muted-foreground";
  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-lg border p-1 backdrop-blur-md",
        dark ? "border-white/5 bg-black/40" : "border-white/60 bg-primary/[0.06] shadow-e1",
      )}
    >
      <span className="rounded-md bg-gradient-to-br from-[#3b2e8f] to-[#5347a8] px-2.5 py-1 font-sans text-[9px] font-bold text-white uppercase shadow-e1">
        Monthly
      </span>
      <span className={cn("px-2.5 py-1 font-sans text-[9px] font-bold uppercase", inactive)}>Quarterly</span>
      <span className={cn("px-2.5 py-1 font-sans text-[9px] font-bold uppercase", inactive)}>Yearly</span>
    </div>
  );
}

function BarChart({ dark }: { dark?: boolean }) {
  return (
    <div className="flex h-[140px] w-full items-end justify-between gap-4">
      {barData.map((bar) => (
        <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
          <div
            className="w-6 rounded-t-[4px] bg-gradient-to-b from-(--brand-syncrobotic) to-[#7b68ee]"
            style={{ height: `${bar.height}px` }}
          />
          <span className={cn("font-sans text-[10px]", dark ? "text-(--neutral-400)" : "text-(--neutral-500)")}>
            {bar.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function StatisticsDemo({ dark }: { dark?: boolean }) {
  return (
    <Card className="w-full max-w-[465px]" hoverable>
      <CardHeader className="flex flex-row items-center justify-between gap-3 px-6 pb-0">
        <div className="flex shrink-0 flex-col gap-0.5">
          <CardTitle className="text-sm whitespace-nowrap">Simple Bar</CardTitle>
          <CardDescription className="whitespace-nowrap">過去 30 天</CardDescription>
        </div>
        <CardAction className="static col-auto row-auto self-auto justify-self-auto">
          <PeriodTabs dark={dark} />
        </CardAction>
      </CardHeader>
      <CardContent className="px-6 pt-2">
        <BarChart dark={dark} />
      </CardContent>
    </Card>
  );
}

/* -------------------------------------- 02. Notifications -------------------------------------- */

type NotificationTag = "Security" | "System";

const notifications: { title: string; description: string; time: string; tag: NotificationTag }[] = [
  {
    title: "Security Breach Detected",
    description: "Unauthorized access attempt in Sector-G.",
    time: "2 min ago",
    tag: "Security",
  },
  {
    title: "Core Sync Initiated",
    description: "Database clusters synchronizing with backup.",
    time: "15 min ago",
    tag: "System",
  },
  {
    title: "Core Sync Initiated",
    description: "Database clusters synchronizing with backup.",
    time: "15 min ago",
    tag: "System",
  },
];

function NotificationsDemo() {
  return (
    <Card className="w-full" hoverable>
      <CardHeader>
        <CardTitle className="text-xl">通知中心</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm" className="h-8 gap-1 font-sans text-sm tracking-[1.1px] text-primary normal-case">
            View All
            <ArrowRight aria-hidden="true" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {notifications.map((n, i) => (
          <div
            key={i}
            className="flex items-start gap-4 rounded-xl border border-primary/20 bg-primary/5 p-[17px]"
          >
            <div className="flex flex-1 flex-col gap-1">
              <p className="font-sans text-sm font-bold text-foreground">{n.title}</p>
              <p className="text-xs text-muted-foreground">{n.description}</p>
              <p className="pt-1 text-[10px] text-(--neutral-400)">{n.time}</p>
            </div>
            <Badge variant={n.tag === "Security" ? "error" : "info"} size="sm" className="shrink-0 normal-case">
              {n.tag}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------- 03. Media Lists -------------------------------------- */

type MediaRow = {
  title: string;
  meta: string;
  metaItalic?: boolean;
  status?: "online" | "offline" | "busy";
  seed: number;
};

const mediaListLight: MediaRow[] = [
  { title: "HQ-3F-Conf-East-02", meta: "運行時間：12d 05h 30m", status: "online", seed: 0 },
  { title: "ZoneA-Gate-Entry-LPR", meta: "運行時間：12d 05h 30m", status: "offline", seed: 1 },
  { title: "Core-X Mainframe", meta: "Status: Re-indexing clusters", metaItalic: true, status: "busy", seed: 2 },
];

const mediaListDark: MediaRow[] = [
  { title: "HQ-3F-Conf-East-02", meta: "98.4% Confidence Rating", metaItalic: true, status: "online", seed: 3 },
  { title: "ZoneA-Gate-Entry-LPR", meta: "Decommissioned: Epoch 44", metaItalic: true, status: "offline", seed: 1 },
  { title: "Legacy Logic Gate", meta: "Decommissioned: Epoch 44", metaItalic: true, status: "offline", seed: 1 },
];

function MediaListDemo({ dark }: { dark?: boolean }) {
  const rows = dark ? mediaListDark : mediaListLight;
  return (
    <Card className="w-full" hoverable>
      <CardHeader>
        <CardTitle className="text-xl">設備概況</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm" className="h-8 gap-1 font-sans text-xs tracking-[1.1px] text-primary uppercase">
            More
            <ArrowRight aria-hidden="true" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {rows.map((row, i) => (
          <div key={i} className="flex items-center gap-6 rounded-xl border border-primary/20 bg-primary/5 p-[17px]">
            <CardMedia status={row.status}>
              <Image
                src={mediaThumb(row.seed)}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
              {row.status === "offline" ? (
                <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <VideoOff className="size-4 text-white/80" aria-hidden="true" />
                </span>
              ) : null}
            </CardMedia>
            <div className="flex flex-1 flex-col gap-1">
              <p className="font-sans text-base font-bold text-foreground">{row.title}</p>
              <p className={cn("text-xs text-muted-foreground", row.metaItalic && "italic")}>{row.meta}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------ 03. Forms ------------------------------------------ */

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={htmlFor} className="font-sans text-xs font-bold tracking-[1px] text-muted-foreground uppercase">
        {label}
      </label>
      {children}
    </div>
  );
}

function FormsDemo({ idPrefix }: { idPrefix: string }) {
  return (
    <Card className="w-full" hoverable>
      <CardHeader>
        <CardTitle>Deploy New Unit</CardTitle>
        <CardDescription>Configure the parameters for unit initialization.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 pt-6">
        <Field label="Unit Designation" htmlFor={`${idPrefix}-unit`}>
          <Input id={`${idPrefix}-unit`} placeholder="e.g. VECTOR-01" />
        </Field>
        <Field label="Sector Assignment" htmlFor={`${idPrefix}-sector`}>
          <Input id={`${idPrefix}-sector`} defaultValue="Main Laboratory (Alpha)" />
        </Field>
        <div className="flex flex-col gap-4">
          <span className="font-sans text-xs font-bold tracking-[1px] text-muted-foreground uppercase">Priority Level</span>
          <RadioGroup defaultValue="routine" className="flex flex-row items-center gap-6">
            <label className="flex items-center gap-2 font-sans text-sm font-medium text-foreground">
              <RadioGroupItem value="routine" id={`${idPrefix}-routine`} />
              Routine
            </label>
            <label className="flex items-center gap-2 font-sans text-sm font-medium text-foreground">
              <RadioGroupItem value="urgent" id={`${idPrefix}-urgent`} />
              Urgent
            </label>
          </RadioGroup>
        </div>
      </CardContent>
      <CardFooter className="justify-end border-t border-border pt-6">
        <Button variant="secondary" size="sm">
          Cancel
        </Button>
        <Button variant="default" size="sm">
          Submit
        </Button>
      </CardFooter>
    </Card>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function CardPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Card</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Card</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Card卡片是資訊載體與空間容器，透過明確的物理邊界，將異質、不相關的數據進行結構化封裝，在資訊密集的介面中建立清晰的視覺層級，作為介面的樂高積木，卡片能將複雜的圖表、表單或清單優雅地包裹，透過嚴謹的幾何外殼，它不僅能幫助用戶大腦快速對齊資訊、降低視覺疲勞，更能要在維持全站視覺一致性的同時，賦予頁面極致的排版彈性。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Statistics"
            code={`<Card>\n  <CardHeader className="flex-row items-center justify-between">\n    <div>\n      <CardTitle>Simple Bar</CardTitle>\n      <CardDescription>過去 30 天</CardDescription>\n    </div>\n    <CardAction><PeriodTabs /></CardAction>\n  </CardHeader>\n  <CardContent>\n    <BarChart />\n  </CardContent>\n</Card>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <StatisticsDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <StatisticsDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Notifications"
            code={`<Card>\n  <CardHeader>\n    <CardTitle>通知中心</CardTitle>\n    <CardAction>\n      <Button variant="ghost" size="sm">View All <ArrowRight /></Button>\n    </CardAction>\n  </CardHeader>\n  <CardContent>\n    {notifications.map((n) => (\n      <div key={n.title}>\n        <p>{n.title}</p>\n        <p>{n.description}</p>\n        <Badge variant={n.tag === "Security" ? "error" : "info"} size="sm">{n.tag}</Badge>\n      </div>\n    ))}\n  </CardContent>\n</Card>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <NotificationsDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <NotificationsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Media Lists"
            code={`<Card>\n  <CardHeader>\n    <CardTitle>設備概況</CardTitle>\n    <CardAction>\n      <Button variant="ghost" size="sm">More <ArrowRight /></Button>\n    </CardAction>\n  </CardHeader>\n  <CardContent>\n    {devices.map((d) => (\n      <div key={d.title}>\n        <CardMedia status={d.status}>\n          <img src={d.thumb} alt="" />\n        </CardMedia>\n        <p>{d.title}</p>\n        <p>{d.meta}</p>\n      </div>\n    ))}\n  </CardContent>\n</Card>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <MediaListDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <MediaListDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Forms"
            code={`<Card>\n  <CardHeader>\n    <CardTitle>Deploy New Unit</CardTitle>\n    <CardDescription>Configure the parameters for unit initialization.</CardDescription>\n  </CardHeader>\n  <CardContent>\n    <Field label="Unit Designation"><Input placeholder="e.g. VECTOR-01" /></Field>\n    <Field label="Sector Assignment"><Input defaultValue="Main Laboratory (Alpha)" /></Field>\n    <RadioGroup defaultValue="routine">\n      <RadioGroupItem value="routine" />Routine\n      <RadioGroupItem value="urgent" />Urgent\n    </RadioGroup>\n  </CardContent>\n  <CardFooter className="justify-end border-t">\n    <Button variant="secondary">Cancel</Button>\n    <Button>Submit</Button>\n  </CardFooter>\n</Card>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <FormsDemo idPrefix="light" />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <FormsDemo idPrefix="dark" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
