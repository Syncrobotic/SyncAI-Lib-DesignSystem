"use client";

import * as React from "react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

// Figma — website file, node 958:13443 (strip), with the palette it switches
// between defined at 1275:14154 (Core Brand) and 1275:14219 (Gradient Application).
//
// Underline tabs over a hairline rule; the active brand carries a 4px gradient bar.
// Selecting a brand sets `data-brand` on the scope wrapper, which re-points
// --brand-active / --brand-active-dark / --brand-active-gradient. Everything below
// reads the accent from those, so the previews re-theme without any of them naming
// a brand. See the "Active brand" block in globals.css for why only the .light and
// .dark panel scopes re-resolve — that is what keeps the site chrome on Syncrobotic.

const brands = [
  { id: "syncrobotic", label: "SYNCROBOTIC" },
  { id: "orbie", label: "ORBIE" },
  { id: "localmind", label: "LOCALMIND" },
] as const;

export type Brand = (typeof brands)[number]["id"];

/** Lets a preview that has to leave the scope — a dialog portalled to the body,
 *  say — carry the chosen brand with it as `data-brand`. */
const BrandContext = React.createContext<Brand>("syncrobotic");

export function useBrand() {
  return React.useContext(BrandContext);
}

/** Wraps a page's showcase so the tab strip and the previews share one brand. */
export function BrandScope({
  defaultBrand = "syncrobotic",
  className,
  children,
}: {
  defaultBrand?: Brand;
  className?: string;
  children: React.ReactNode;
}) {
  const [brand, setBrand] = React.useState<Brand>(defaultBrand);
  const [track, setTrack] = React.useState<HTMLDivElement | null>(null);
  const [marker, setMarker] = React.useState<{ left: number; width: number } | null>(null);

  // Measured rather than derived from the index: the three tabs are flex-1
  // today, but a measured marker keeps up if that ever stops being true. The
  // track is held in state so the effect can depend on it, and the
  // measurement lands in a rAF so nothing sets state from an effect body.
  React.useEffect(() => {
    if (!track) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const active = track.querySelector<HTMLElement>("[data-brand-tab][data-active]");
        if (!active) return setMarker(null);
        // Rects rather than offsetLeft/offsetWidth, which round to whole
        // pixels and leave the pill hanging fractionally over the tab beside
        // it — see the same measurement in Tabs.
        const box = active.getBoundingClientRect();
        const rail = track.getBoundingClientRect();
        // clientLeft because the marker is positioned against the track's
        // padding box while a rect measures its border box, and both tracks
        // are drawn with a 1px border.
        setMarker({ left: box.left - rail.left - track.clientLeft + track.scrollLeft, width: box.width });
      });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
    };
  }, [track, brand]);

  return (
    <BrandContext.Provider value={brand}>
    <div data-brand={brand} className={cn("flex flex-col gap-16", className)}>
      {/* Figma — website 1468:14286. A white capsule holding three equal pills;
          the active one is painted with the Primary button's own ramp, border and
          glow (--btn-gradient-primary / --btn-border-primary /
          --btn-glow-primary-default), so it re-themes with the brand for free.
          flex-1 gives the three equal widths, so unlike the old underline strip
          nothing resizes when the bold moves between labels. */}
      {/* The strip arrives with everything else rather than being there before
          the page is: every section under it is revealed on entry, and the one
          control above them used to be painted at full strength on the first
          frame. */}
      {/* 360 是檔案給的寬度，但在 390 的畫面上內容欄只有 342 —— 固定寬會把整頁
          推出去。改成上限：桌機仍然是 360，窄螢幕跟著縮，三個標籤本來就是 flex-1。 */}
      <Reveal className="w-full max-w-[360px]">
      <div
        ref={setTrack}
        className="relative flex w-full items-center justify-center rounded-full border border-(--fc-capsule-border) bg-(--fc-capsule-bg) p-1 backdrop-blur-[6px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]"
      >
        {/* One pill that travels, rather than a fresh one appearing on the tab
            you clicked — the same movement Tabs' own marker makes. First in
            the DOM so the labels paint over it, and only rendered once
            measured, so it starts where it belongs.
            Being measured, it cannot be there on the first frame, so it fades
            in rather than appearing at full strength a frame late. */}
        {marker ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[3px] bottom-[3px] left-0 animate-[brand-pill-in_var(--duration-500)_var(--easing-decelerate)_both] rounded-full border border-[color:var(--btn-border-primary)] bg-[image:var(--btn-gradient-primary)] shadow-[var(--btn-glow-primary-default)] transition-[transform,width] duration-300 ease-standard motion-reduce:transition-none"
            style={{ width: marker.width, transform: `translateX(${marker.left}px)` }}
          />
        ) : null}
        {brands.map(({ id, label }) => {
          const isActive = id === brand;
          return (
            <button
              key={id}
              type="button"
              data-brand-tab={id}
              data-active={isActive || undefined}
              aria-pressed={isActive}
              onClick={() => setBrand(id)}
              className={cn(
                "relative z-10 flex h-8 min-w-px flex-1 cursor-pointer items-center justify-center rounded-full px-4 py-2",
                // The label's white has to arrive with the pill, not ahead of
                // it: at the default 150ms it turned white while the pill was
                // still two tabs away (white on the pale track) and the tab it
                // was leaving went grey with the pill still under it. Waiting
                // out the pill's 300ms travel, then crossing over, hands the
                // colour off where the pill actually is.
                "font-sans text-[12px]/[20px] whitespace-nowrap",
                "transition-colors delay-150 duration-150 motion-reduce:transition-none motion-reduce:delay-0",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-active)",
                isActive
                  ? "font-bold text-white"
                  : // Tabs' capsule hover, a 12% brand wash, with the label
                    // taken to the brand rather than Tabs' --tab-hover-fg: that
                    // token is the brand over 50% white, which lifts a tab away
                    // from a muted rest colour but here would leave the hovered
                    // label paler than the two it sits between. At full brand
                    // the row previews what selecting it does.
                    // delay-0 takes back the wait that only exists to let the
                    // pill catch up; an active tab has no hover state to undo,
                    // since the pointer lands on it as it stops being hoverable.
                    // The wash is an inset layer, not the button's background:
                    // the tabs touch, so a full-bleed one met the pill edge to
                    // edge. Same treatment as Tabs' capsule.
                    "text-(--fc-anchor-grey) hover:text-(--tab-active-fg) hover:delay-0 before:pointer-events-none before:absolute before:inset-y-0 before:inset-x-[3px] before:-z-10 before:rounded-full before:bg-(--tab-capsule-hover-bg) before:opacity-0 before:transition-opacity before:duration-150 before:ease-out hover:before:opacity-100 motion-reduce:before:transition-none",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
      </Reveal>
      {children}
    </div>
    </BrandContext.Provider>
  );
}
