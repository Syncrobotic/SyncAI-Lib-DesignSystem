import Image from "next/image";
import { ArrowRight, VideoOff } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardMedia,
  CardRow,
  CardTitle,
} from "@/registry/syncai/ui/card";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Input } from "@/registry/syncai/ui/input";
import { RadioGroup, RadioGroupItem } from "@/registry/syncai/ui/radio-group";
import { Segmented } from "@/registry/syncai/ui/segmented";
import { ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* --------------------------------------------------------------------------
 * Figma — website 162:4700 against library 97:1452. Four use cases of one
 * shell: a chart, a notification feed, a media list and a form.
 *
 * The cards are the preview here. The file lays them straight into the
 * content column, two to a row — 465 / 464 / 464 / 456 wide against gaps of
 * 32 / 32 / 32 / 48 — with no panel behind them, because the card already
 * supplies the surface that every other component page needs a panel for. The
 * light/dark wrappers below therefore carry the token scope and nothing else.
 * ------------------------------------------------------------------------ */

/** Token scope only — no fill, no border, no padding. See the note above. */
function Scope({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return <div className={dark ? "dark" : "light"}>{children}</div>;
}

/* --------------------------------- Demo thumbnail sources --------------------------------- */
/* Stylized abstract "device photo" placeholders, inlined as SVG data URIs —
   no network fetch, so the doc page never depends on an external host
   (mirrors the Avatar doc page's photoSrc convention). */

/* A camera frame is not brand-coloured. These are the dim, desaturated grounds
   a lens actually returns, which is what the file's photographs are; the ramp
   they replace was the brand purple and read as decoration rather than a feed. */
/* spec-exempt（色碼）：這八個值不是配色，是「鏡頭會拍到的暗場」—— 一組假的
   照片底，用來讓卡片的媒體格看起來像影像而不是色塊。收到中性階會讓四張照片
   變成同一個灰，也就不再像照片。 */
const SCENE_GROUNDS: [string, string][] = [
  ["#3d4756", "#1c2230"],
  ["#454b52", "#22262c"],
  ["#38434f", "#1a2029"],
  ["#4a4f5e", "#242833"],
];

/* 97:2385 — the file plates an offline thumbnail over with this grey in both
   the light and the dark card, so it is not a mode-dependent value. */
const OFFLINE_PLATE: [string, string] = ["var(--neutral-300)", "var(--neutral-400)"];

/** The thumbnail stands in for the file's photographs. A row that is still
 *  reporting shows a frame from its camera — a floor plane, three silhouettes
 *  and a light source, under the vignette a lens leaves at the corners. A row
 *  that is offline has no frame to show, so it keeps the same ground and drops
 *  everything drawn on it; the video-off glyph over the top is what says why. */
function mediaThumb(seed: number, live: boolean) {
  const [from, to] = live ? SCENE_GROUNDS[seed % SCENE_GROUNDS.length] : OFFLINE_PLATE;
  const scene = live
    ? // Floor plane, then a desk, a figure and a cabinet. Three plain bars on a
      // shared baseline read as a chart rather than a room, so each silhouette
      // has its own footprint and the middle one carries a head.
      `<path d='M0 43 L64 35 L64 64 L0 64 Z' fill='rgba(255,255,255,0.12)'/>` +
      `<rect x='3' y='33' width='20' height='11' rx='1.5' fill='rgba(0,0,0,0.28)'/>` +
      `<rect x='27' y='19' width='10' height='25' rx='5' fill='rgba(0,0,0,0.40)'/>` +
      `<circle cx='32' cy='16' r='4.5' fill='rgba(0,0,0,0.40)'/>` +
      `<rect x='46' y='22' width='13' height='22' rx='1.5' fill='rgba(0,0,0,0.26)'/>` +
      `<circle cx='52' cy='10' r='6' fill='rgba(255,255,255,0.22)'/>` +
      `<rect width='64' height='64' fill='url(#v)'/>`
    : "";
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'>` +
    `<defs>` +
    `<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
    `<stop offset='0' stop-color='${from}'/><stop offset='1' stop-color='${to}'/>` +
    `</linearGradient>` +
    `<radialGradient id='v' cx='0.5' cy='0.5' r='0.75'>` +
    `<stop offset='0.45' stop-color='rgba(0,0,0,0)'/><stop offset='1' stop-color='rgba(0,0,0,0.35)'/>` +
    `</radialGradient>` +
    `</defs>` +
    `<rect width='64' height='64' fill='url(#g)'/>${scene}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/* --------------------------------------- 01. Statistics --------------------------------------- */

/* 524:255-264 — five bars 24 wide on a shared baseline, their labels 8px under
   it. The columns are the label's 67 wide on a 91 pitch, not an even fifth of
   the plot: at flex-1 the pitch came out 86 and the first bar sat 43 into the
   box against the file's 33.5.

   The ramp holds var(--brand-syncrobotic) for the first 63% of the bar before opening toward
   var(--brand-active), which is what keeps a 23px bar from reading as a different colour to
   a 54px one. */
const barData = [
  { label: "Jan", height: 23 },
  { label: "Feb", height: 31 },
  { label: "Mar", height: 39 },
  { label: "Apr", height: 47 },
  { label: "May", height: 54 },
];

const periods = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
];

function StatisticsCard() {
  return (
    <Card className="w-full gap-0 py-0">
      {/* Header-Zone 524:248 — its own 16/14 padding, not the shell's. */}
      <div className="flex items-center justify-between gap-4 px-4 py-4">
        <div className="flex shrink-0 flex-col gap-0.5">
          <p className="font-sans text-[14px] leading-4 font-bold whitespace-nowrap text-(--cd-title)">
            Simple Bar
          </p>
          <p className="font-sans text-[12px] leading-[14px] whitespace-nowrap text-(--cd-meta)">過去 30 天</p>
        </div>
        {/* 524:252 is 42 tall against the shared component's 36, and the
            70px Header-Zone is measured off it — at 36 the zone comes to 64. */}
        <Segmented
          aria-label="Period"
          options={periods}
          defaultValue="monthly"
          className="h-[42px] shrink-0 p-1"
        />
      </div>
      {/* Content-Slot 524:253 — 173 tall with the plot inset 16 all round. */}
      <div className="h-[173px] overflow-hidden px-4 py-4">
        <div className="flex h-[141px] w-full items-end justify-between">
          {barData.map((bar) => (
            <div key={bar.label} className="flex w-[67px] shrink-0 flex-col items-center gap-2">
              <div
                className="w-6 rounded-t-xs bg-gradient-to-b from-(--brand-syncrobotic) from-[63.043%] to-[var(--brand-active)]"
                style={{ height: `${bar.height}px` }}
              />
              <span className="font-sans text-[10px] leading-normal text-(--cd-bar-label)">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* --------------------------------- The feed and list shell ---------------------------------
 * 162:4830 and 162:4911 are the same card: 33px of padding, a 24px gap, a
 * header row inset a further 8, and a 250px content well. The well is 250 in
 * both sections, both modes and both files while its three rows come to 299,
 * so the last one is cut on purpose — the card is showing that the feed runs
 * on, which is what the View All beside it is for.
 *
 * A static file can only draw that; here the well scrolls, so the rows the cut
 * is promising can actually be reached. overscroll-contain because this is a
 * short scroller sitting in a long page — without it, reaching the end of the
 * feed carries straight on into scrolling the page. The other scrollers in the
 * registry are all inside popovers, where nothing behind them scrolls, which
 * is why they do not carry it. */

/* Padding and the header/well gap come from the library, which the request
 * named: 509:2557 puts its header at (33,17) and its well at (33,73) inside a
 * 340-tall card, so 33 across, 17 down and 16 between. The website page draws
 * the same card at 33 all round with 24 between, in a 380-tall frame.
 *
 * 32 and 16 in the class list rather than 33 and 17: the file measures from
 * the card's outer edge and its 1px stroke sits inside that, so 1 + 32 lands
 * the header exactly on the file's 33. The form card's zones are the same
 * figure for the same reason.
 *
 * The header/content gap is 8, which only a single-node fetch of 509:2557
 * says. The whole-page export reports gap-[24px] for the same node, and the
 * node coordinates put the well 16 below the header — the instance is stretched
 * to a fixed 340 in the mock, which spreads the declared 8. The declaration is
 * the design; 8 it is. */
function FeedCard({
  title,
  action,
  children,
}: {
  title: string;
  action: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full gap-2 px-8 py-4">
      <CardHeader className="flex flex-row items-center justify-between gap-4 px-2">
        <CardTitle className="text-[20px] leading-[40px] whitespace-nowrap">{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent
        className={cn(
          "flex h-[250px] flex-col gap-2 overflow-y-auto overscroll-contain px-0",
          // No visible scrollbar. The file draws none, and a platform bar that
          // is always shown — Windows, or macOS set to show them permanently —
          // puts a grey stripe down the side of the card. scrollbar-width for
          // Firefox and current Chrome, the pseudo-element for older WebKit;
          // both only hide the bar, so the well still scrolls by wheel, trackpad
          // and keyboard.
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        {children}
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

function NotificationsCard() {
  return (
    <FeedCard
      title="通知中心"
      action={
        <Button variant="ghost" size="sm" className="h-8 gap-1 font-sans text-sm tracking-[1.1px] text-primary normal-case">
          View All
          <ArrowRight aria-hidden="true" />
        </Button>
      }
    >
      {notifications.map((n, i) => (
        <CardRow key={i} className="shrink-0 items-center gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="font-sans text-[14px] leading-[20px] font-bold text-(--cd-title)">{n.title}</p>
            <p className="font-sans text-[12px] leading-[16px] text-(--cd-meta)">{n.description}</p>
            <p className="font-sans text-[10px] leading-[15px] text-(--cd-time)">{n.time}</p>
          </div>
          {/* 495:8815 / 495:8818 — Security is the file's green, not its red;
              both land on tokens the system already has, to the channel. */}
          <Badge
            variant={n.tag === "Security" ? "success" : "info"}
            className="h-5 shrink-0 rounded-sm px-4 text-[10px] leading-4 normal-case"
          >
            {n.tag}
          </Badge>
        </CardRow>
      ))}
    </FeedCard>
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

function MediaListCard({ dark }: { dark?: boolean }) {
  const rows = dark ? mediaListDark : mediaListLight;
  return (
    <FeedCard
      title="設備概況"
      action={
        <Button variant="ghost" size="sm" className="h-8 gap-1 font-sans text-xs tracking-[1.1px] text-primary">
          More
          <ArrowRight aria-hidden="true" />
        </Button>
      }
    >
      {rows.map((row, i) => (
        <CardRow key={i} className="shrink-0 gap-6">
          <CardMedia status={row.status}>
            <Image src={mediaThumb(row.seed, row.status !== "offline")} alt="" fill unoptimized className="object-cover" />
            {row.status === "offline" ? (
              // No scrim: the plate underneath is already the file's grey, so
              // the glyph goes dark on it rather than light through a wash.
              <span className="absolute inset-0 flex items-center justify-center">
                <VideoOff className="size-[17px] text-[var(--neutral-500)]" aria-hidden="true" />
              </span>
            ) : null}
          </CardMedia>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="font-sans text-[16px] leading-[24px] font-bold text-(--cd-title)">{row.title}</p>
            <p className={cn("font-sans text-[12px] leading-[16px] text-(--cd-meta)", row.metaItalic && "italic")}>
              {row.meta}
            </p>
          </div>
        </CardRow>
      ))}
    </FeedCard>
  );
}

/* ------------------------------------------ 04. Forms ------------------------------------------ */
/* 162:5103 — three zones divided by hairlines: a 32px header, a 32px body on a
   24px gap, and a footer at 32/24 with its actions to the right. */

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={htmlFor} className="font-sans text-[14px] leading-4 font-bold text-(--cd-title)">
        {label}
      </label>
      {children}
    </div>
  );
}

function FormCard({ idPrefix }: { idPrefix: string }) {
  return (
    <Card className="w-full gap-0 py-0">
      <div className="flex flex-col border-b border-(--cd-border) px-8 py-4">
        <CardTitle className="text-[18px] leading-[28px]">Deploy New Unit</CardTitle>
        <CardDescription className="text-[12px] leading-[16px]">
          Configure the parameters for unit initialization.
        </CardDescription>
      </div>
      <div className="flex flex-col gap-6 p-8">
        <Field label="Unit Designation" htmlFor={`${idPrefix}-unit`}>
          <Input id={`${idPrefix}-unit`} placeholder="e.g. VECTOR-01" />
        </Field>
        <Field label="Sector Assignment" htmlFor={`${idPrefix}-sector`}>
          <Input id={`${idPrefix}-sector`} defaultValue="Main Laboratory (Alpha)" />
        </Field>
        <div className="flex flex-col gap-4">
          <span className="font-sans text-[14px] leading-4 font-bold text-(--cd-title)">Priority Level</span>
          <RadioGroup defaultValue="routine" className="flex flex-row items-center gap-6">
            <label className="flex items-center gap-2 font-sans text-sm leading-4 font-medium text-(--cd-title)">
              <RadioGroupItem value="routine" id={`${idPrefix}-routine`} />
              Routine
            </label>
            <label className="flex items-center gap-2 font-sans text-sm leading-4 font-medium text-(--cd-title)">
              <RadioGroupItem value="urgent" id={`${idPrefix}-urgent`} />
              Urgent
            </label>
          </RadioGroup>
        </div>
      </div>
      <div className="flex items-center justify-end gap-4 border-t border-(--cd-border) px-8 py-4">
        <Button variant="secondary" size="sm">
          Cancel
        </Button>
        <Button variant="default" size="sm">
          Submit
        </Button>
      </div>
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
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-anchor-grey)">Card</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Card卡片是資訊載體與空間容器，透過明確的物理邊界，將異質、不相關的數據進行結構化封裝，在資訊密集的介面中建立清晰的視覺層級，作為介面的樂高積木，卡片能將複雜的圖表、表單或清單優雅地包裹，透過嚴謹的幾何外殼，它不僅能幫助用戶大腦快速對齊資訊、降低視覺疲勞，更能要在維持全站視覺一致性的同時，賦予頁面極致的排版彈性。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Statistics"
            code={`<Card>\n  <div className="flex items-center justify-between px-4 py-4">\n    <div>\n      <p className="text-sm font-bold">Simple Bar</p>\n      <p className="text-xs text-(--cd-meta)">過去 30 天</p>\n    </div>\n    <Segmented options={periods} defaultValue="monthly" />\n  </div>\n  <div className="h-[173px] p-4">{chart}</div>\n</Card>`}
          >
            <Scope>
              <StatisticsCard />
            </Scope>
            <Scope dark>
              <StatisticsCard />
            </Scope>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Notifications"
            code={`<Card className="p-8">\n  <CardHeader className="px-2">\n    <CardTitle>通知中心</CardTitle>\n    <Button variant="ghost" size="sm">View All <ArrowRight /></Button>\n  </CardHeader>\n  <CardContent className="h-[250px] overflow-hidden">\n    <CardRow>\n      <div className="flex-1">…</div>\n      <Badge variant="success">Security</Badge>\n    </CardRow>\n  </CardContent>\n</Card>`}
          >
            <Scope>
              <NotificationsCard />
            </Scope>
            <Scope dark>
              <NotificationsCard />
            </Scope>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Media Lists"
            code={`<CardRow className="gap-6">\n  <CardMedia status="online">\n    <Image src={thumb} alt="" fill />\n  </CardMedia>\n  <div className="flex-1">\n    <p className="text-base font-bold">HQ-3F-Conf-East-02</p>\n    <p className="text-xs text-(--cd-meta)">運行時間：12d 05h 30m</p>\n  </div>\n</CardRow>`}
          >
            <Scope>
              <MediaListCard />
            </Scope>
            <Scope dark>
              <MediaListCard dark />
            </Scope>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Forms"
            code={`<Card>\n  <div className="border-b border-(--cd-border) px-8 py-4">\n    <CardTitle>Deploy New Unit</CardTitle>\n    <CardDescription>Configure the parameters…</CardDescription>\n  </div>\n  <div className="flex flex-col gap-6 p-8">{fields}</div>\n  <div className="flex justify-end gap-4 border-t border-(--cd-border) px-8 py-4">\n    <Button variant="secondary" size="sm">Cancel</Button>\n    <Button size="sm">Submit</Button>\n  </div>\n</Card>`}
          >
            <Scope>
              <FormCard idPrefix="light" />
            </Scope>
            <Scope dark>
              <FormCard idPrefix="dark" />
            </Scope>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
