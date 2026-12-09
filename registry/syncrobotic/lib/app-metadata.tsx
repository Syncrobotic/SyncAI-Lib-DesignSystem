// @syncrobotic/app-metadata v0.82.1 · update: npx shadcn add @syncrobotic/app-metadata --overwrite
/*
  The page info every SYNCROBOTIC product needs: tab icon, Apple touch icon, social card (with CJK text), web manifest, and
  metadata defaults that keep a product out of search unless it is public. It also installs app/icon.svg and
  app/apple-icon.tsx; for Next.js's App Router.
*/
import type { Metadata, MetadataRoute } from "next"
import { ImageResponse } from "next/og"

/** What every helper here needs to know about the product. `locale` is Open Graph's form, "en_US" (the default) or "zh_TW". */
export type AppInfo = {
  name: string
  description: string
  /** The canonical origin, such as "https://annotator.syncrobotic.me". */
  url: string
  /** Index the site in search engines. Default false: products behind a sign-in stay out of search. */
  public?: boolean
  locale?: string
}

// next/og renders outside the page, without CSS variables, so the theme's colours are written out here.
// The dark background and foreground, muted foreground and light card of syncrobotic-theme.css.
export const brandColors = {
  background: "#09090b", // tokens-ok: next/og has no CSS variables
  foreground: "#fafafa", // tokens-ok: next/og has no CSS variables
  mutedForeground: "#a1a1aa", // tokens-ok: next/og has no CSS variables
  card: "#ffffff", // tokens-ok: next/og has no CSS variables
} as const

// The official mark (public/brand/syncrobotic-mark.svg on the docs site), geometry copied verbatim.
export const MARK_VIEWBOX = "0 0 200 200"
export const MARK_DISC = {
  d: "M0 0 C1.07305389 0.00181274 1.07305389 0.00181274 2.16778564 0.00366211 C22.73800208 0.09818217 42.93969456 5.50171242 59.4375 18.375 C60.30375 19.02984375 61.17 19.6846875 62.0625 20.359375 C79.93028662 34.35580785 92.54833472 53.42182448 98.4375 75.375 C98.61265137 75.96933838 98.78780273 76.56367676 98.96826172 77.17602539 C100.94177067 84.65370538 100.8363546 92.25874975 100.8125 99.9375 C100.8112915 100.65286926 100.81008301 101.36823853 100.80883789 102.10528564 C100.71476386 122.57843409 95.38233138 143.01133054 82.4375 159.375 C81.67050781 160.365 80.90351563 161.355 80.11328125 162.375 C65.48726496 180.73222682 47.86106125 191.79139289 25.4375 198.375 C24.79014893 198.57077637 24.14279785 198.76655273 23.47583008 198.96826172 C16.06958918 200.92337677 8.48072108 200.77362773 0.875 200.75 C0.15963074 200.7487915 -0.55573853 200.74758301 -1.29278564 200.74633789 C-21.86300208 200.65181783 -42.06469456 195.24828758 -58.5625 182.375 C-59.42875 181.72015625 -60.295 181.0653125 -61.1875 180.390625 C-79.05528662 166.39419215 -91.67333472 147.32817552 -97.5625 125.375 C-97.73765137 124.78066162 -97.91280273 124.18632324 -98.09326172 123.57397461 C-100.06677067 116.09629462 -99.9613546 108.49125025 -99.9375 100.8125 C-99.93568726 99.73944611 -99.93568726 99.73944611 -99.93383789 98.64471436 C-99.83931783 78.07449792 -94.43578758 57.87280544 -81.5625 41.375 C-80.90765625 40.50875 -80.2528125 39.6425 -79.578125 38.75 C-65.58169215 20.88221338 -46.51567552 8.26416528 -24.5625 2.375 C-23.96816162 2.19984863 -23.37382324 2.02469727 -22.76147461 1.84423828 C-15.28379462 -0.12927067 -7.67875025 -0.0238546 0 0 Z ",
  transform: "translate(99.5625,-0.375)",
}
export const MARK_STROKES = [
  {
    d: "M0 0 C-0.61783793 3.35875739 -1.83515244 5.4433266 -3.87890625 8.16015625 C-4.46712158 8.9490625 -5.05533691 9.73796875 -5.66137695 10.55078125 C-6.28874756 11.37964844 -6.91611816 12.20851563 -7.5625 13.0625 C-8.838655 14.77205082 -10.11469721 16.48168585 -11.390625 18.19140625 C-12.01001953 19.01656738 -12.62941406 19.84172852 -13.26757812 20.69189453 C-15.46359326 23.61764525 -17.64487608 26.55313902 -19.8125 29.5 C-20.71935547 30.72203125 -20.71935547 30.72203125 -21.64453125 31.96875 C-23.16384349 34.05228814 -23.16384349 34.05228814 -24 37 C-22.91332031 37.39638672 -22.91332031 37.39638672 -21.8046875 37.80078125 C-13.00888878 41.56165898 -4.09650543 48.51582077 0.4375 57.0625 C3.49626551 64.82196574 3.19099714 73.76237657 0.25 81.5 C-3.79309101 90.09156839 -8.95159196 95.88324878 -17.6875 99.8125 C-22.16296088 101.4169105 -26.25627328 102.11780295 -30.9987793 102.24047852 C-32.45135384 102.27909752 -32.45135384 102.27909752 -33.93327332 102.3184967 C-38.3520998 102.40348363 -42.77078416 102.46850365 -47.19018555 102.51489258 C-49.51305437 102.54651278 -51.83576227 102.59424584 -54.15795898 102.65844727 C-75.91307937 103.25085474 -75.91307937 103.25085474 -82.54296875 98.80859375 C-86.72525831 94.37846481 -87.04513892 89.97257038 -86.87890625 84.0546875 C-86.79511719 82.88164062 -86.71132812 81.70859375 -86.625 80.5 C-86.57988281 79.29601562 -86.53476563 78.09203125 -86.48828125 76.8515625 C-86.37099028 73.89583017 -86.20720251 70.95056379 -86 68 C-82.14961573 69.19802116 -78.65295231 70.49031301 -75.1875 72.5625 C-74.41792969 72.99691406 -73.64835937 73.43132812 -72.85546875 73.87890625 C-70.68353442 76.36177013 -70.66659324 77.41914401 -70.3840332 80.63256836 C-70.30796341 81.4487413 -70.23189362 82.26491425 -70.15351868 83.1058197 C-70.10285751 83.7308992 -70.05219635 84.3559787 -70 85 C-63.7013125 85.10164192 -57.40283747 85.17156661 -51.10351562 85.21972656 C-48.96183366 85.23980888 -46.8202063 85.26708037 -44.67871094 85.30175781 C-41.59556585 85.35042398 -38.51314738 85.3730029 -35.4296875 85.390625 C-34.47633514 85.41127014 -33.52298279 85.43191528 -32.54074097 85.45318604 C-26.68327254 85.4551513 -23.49141582 84.84011152 -19 81 C-15.47159645 76.9849201 -14.88071711 73.52549211 -14.57421875 68.23046875 C-15.66117267 62.53642571 -19.80691411 59.03433666 -24.3125 55.8125 C-25.35535156 55.05195312 -26.39820313 54.29140625 -27.47265625 53.5078125 C-29.31595708 52.19018789 -31.16627697 50.88369041 -33.02294922 49.58496094 C-34.41866538 48.60857676 -35.81103086 47.62738482 -37.19995117 46.64135742 C-38.54970621 45.68413565 -39.90783908 44.73860197 -41.2746582 43.8059082 C-43.140625 42.48046875 -43.140625 42.48046875 -46 40 C-46 35.74727629 -45.78376005 35.21986448 -43.359375 32.05078125 C-42.79009277 31.2925708 -42.22081055 30.53436035 -41.63427734 29.75317383 C-41.01246582 28.94775146 -40.3906543 28.1423291 -39.75 27.3125 C-35.90746219 22.33477666 -32.16385158 17.47350178 -29.1015625 11.96875 C-21.56158994 -1.17766139 -14.69820229 -2.22215904 0 0 Z ",
    transform: "translate(145,49)",
  },
  {
    d: "M0 0 C0.81700882 0.00141495 1.63401764 0.0028299 2.4757843 0.00428772 C5.08415393 0.00988331 7.69243759 0.02243496 10.30078125 0.03515625 C12.06966022 0.04017182 13.83854053 0.04473463 15.60742188 0.04882812 C19.94274144 0.05985129 24.27799677 0.07711287 28.61328125 0.09765625 C27.19285003 6.30859417 24.1291243 12.59245583 18.61328125 16.09765625 C12.72482893 17.60093486 6.55338388 17.24805733 0.53344727 16.85571289 C-0.10020752 16.9355542 -0.7338623 17.01539551 -1.38671875 17.09765625 C-4.16767779 21.26909481 -3.71742222 24.69728293 -3.69921875 29.59765625 C-3.71533203 30.46519531 -3.73144531 31.33273438 -3.74804688 32.2265625 C-3.74869141 33.06058594 -3.74933594 33.89460938 -3.75 34.75390625 C-3.75298096 35.51509766 -3.75596191 36.27628906 -3.7590332 37.06054688 C-3.14097194 40.44225389 -0.99234637 41.64540139 1.6628418 43.62817383 C2.81973511 44.4271106 2.81973511 44.4271106 4 45.2421875 C5.28487305 46.13454102 5.28487305 46.13454102 6.59570312 47.04492188 C7.48837891 47.66044922 8.38105469 48.27597656 9.30078125 48.91015625 C11.91517781 50.71804523 14.52647499 52.5293513 17.12646484 54.35791016 C18.7511657 55.49453084 20.38920082 56.61238753 22.04150391 57.70849609 C22.77288574 58.21203613 23.50426758 58.71557617 24.2578125 59.234375 C24.9072583 59.66838623 25.5567041 60.10239746 26.22583008 60.54956055 C27.61328125 62.09765625 27.61328125 62.09765625 27.82299805 64.77661133 C27.71918823 65.92552856 27.71918823 65.92552856 27.61328125 67.09765625 C12.09142145 69.54275668 3.02967027 64.85300188 -9.53515625 55.8671875 C-11.18326396 54.65151697 -12.80149432 53.39425848 -14.38671875 52.09765625 C-15.29881104 51.36305176 -16.21090332 50.62844727 -17.15063477 49.87158203 C-20.04675044 46.27886816 -20.09460863 43.37058538 -20.015625 38.9453125 C-20.01803696 38.16755966 -20.02044891 37.38980682 -20.02293396 36.58848572 C-20.02195743 34.94866828 -20.00860989 33.3088171 -19.98364258 31.66918945 C-19.94936598 29.17088728 -19.96298196 26.67613266 -19.98242188 24.17773438 C-19.97552155 22.57941214 -19.96584746 20.98109899 -19.953125 19.3828125 C-19.95808487 18.64200943 -19.96304474 17.90120636 -19.96815491 17.13795471 C-19.82547139 10.79359695 -17.42731222 7.38559439 -13.32421875 2.78515625 C-9.38425781 -0.64642263 -4.93116145 -0.03206054 0 0 Z ",
    transform: "translate(77.38671875,48.90234375)",
  },
]

/** The mark for next/og surfaces. Reversed is for a dark ground: the disc in the foreground, the S in the background. */
export function MarkImage({ size, reversed = false }: { size: number; reversed?: boolean }) {
  // tokens-ok: the brand file's own fills
  const fill = reversed
    ? { disc: brandColors.foreground, s: brandColors.background }
    : { disc: "#000000", s: "#fbfbfb" }
  return (
    <svg width={size} height={size} viewBox={MARK_VIEWBOX}>
      <path d={MARK_DISC.d} transform={MARK_DISC.transform} fill={fill.disc} />
      {MARK_STROKES.map((p) => (
        <path key={p.transform} d={p.d} transform={p.transform} fill={fill.s} />
      ))}
    </svg>
  )
}

type OgFont = { name: string; data: ArrayBuffer | Buffer; weight: 400 | 700; style: "normal" }

/** Geist Regular and Bold, read from the `geist` package, so cards use the product's typeface. */
export async function brandFonts(): Promise<OgFont[]> {
  const { readFile } = await import("node:fs/promises")
  const { join } = await import("node:path")
  const dir = join(/*turbopackIgnore: true*/ process.cwd(), "node_modules/geist/dist/fonts/geist-sans")
  const [regular, bold] = await Promise.all([
    readFile(join(dir, "Geist-Regular.ttf")),
    readFile(join(dir, "Geist-Bold.ttf")),
  ])
  return [
    { name: "Geist", data: regular, weight: 400, style: "normal" },
    { name: "Geist", data: bold, weight: 700, style: "normal" },
  ]
}

// Geist has no CJK glyphs. Anything past Latin and general punctuation needs another font.
const needsCjk = (text: string) => /[^\u0000-ɏ -⁯]/.test(text)

/**
 * Noto Sans TC, cut down by Google Fonts to the glyphs in `text`, for next/og (which takes TrueType, the type Google
 * serves a client with no browser user agent). It covers Traditional and Simplified Chinese and Japanese kana.
 * It is fetched when the card renders (at build time for a static card), so a build without network falls back to
 * Geist; ship a font file and pass it to ImageResponse if that matters.
 */
export async function cjkFonts(text: string): Promise<OgFont[]> {
  const load = async (weight: 400 | 700) => {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@${weight}&text=${encodeURIComponent(text)}`,
    ).then((r) => r.text())
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1]
    if (!src) throw new Error("no TrueType source")
    return {
      name: "Noto Sans TC",
      data: await fetch(src).then((r) => r.arrayBuffer()),
      weight,
      style: "normal",
    } as const
  }
  try {
    return await Promise.all([load(400), load(700)])
  } catch (e) {
    console.warn("app-metadata: Noto Sans TC could not load; the card's CJK text falls back to Geist.", e)
    return []
  }
}

export const ogSize = { width: 1200, height: 630 }

/**
 * A social card in the dark theme: the reversed mark and `name` on top, then what the page is (an optional `kind`, its
 * title and one line). Text in Chinese or Japanese loads Noto Sans TC for those glyphs. Serve it from
 * app/opengraph-image.tsx: `export default () => ogCard({ name: "Annotator", title: "…", line: "…" })`.
 */
export async function ogCard({
  name = "SYNCROBOTIC",
  kind,
  title,
  line,
}: {
  name?: string
  kind?: string
  title: string
  line: string
}) {
  const text = [name, kind, title, line].join("")
  const fonts = [...(await brandFonts()), ...(needsCjk(text) ? await cjkFonts(text) : [])]
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: brandColors.background,
        color: brandColors.foreground,
        fontFamily: "Geist",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 32, fontWeight: 700, letterSpacing: 1 }}>
        <MarkImage size={64} reversed />
        {name}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {kind && <div style={{ fontSize: 30, color: brandColors.mutedForeground }}>{kind}</div>}
        <div style={{ fontSize: title.length > 24 ? 72 : 88, fontWeight: 700, lineHeight: 1.05 }}>{title}</div>
        <div
          style={{
            fontSize: 32,
            color: brandColors.mutedForeground,
            maxWidth: 1000,
            lineHeight: 1.35,
            lineClamp: 3,
            display: "block",
          }}
        >
          {line}
        </div>
      </div>
    </div>,
    { ...ogSize, fonts },
  )
}

export const appleIconSize = { width: 180, height: 180 }

/** The Apple touch icon: the mark on a full-bleed light tile (iOS rounds the square itself), with a margin. */
export function appleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: brandColors.card,
      }}
    >
      <MarkImage size={132} />
    </div>,
    appleIconSize,
  )
}

/** A web manifest with the kit's icons (app/icon.svg and app/apple-icon) and its dark background as the theme colour. */
export function appManifest(
  app: AppInfo,
  { shortName = app.name, themeColor = brandColors.background }: { shortName?: string; themeColor?: string } = {},
): MetadataRoute.Manifest {
  return {
    name: app.name,
    short_name: shortName,
    description: app.description,
    start_url: "/",
    display: "standalone",
    background_color: themeColor,
    theme_color: themeColor,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  }
}

/**
 * The root layout's metadata: a title template ("Page · Name"), Open Graph and Twitter defaults, and `robots` that keep
 * the site out of search (noindex, nofollow, nocache) unless `public` is true.
 */
export function siteMetadata(app: AppInfo): Metadata {
  const locale = app.locale ?? "en_US"
  return {
    metadataBase: new URL(app.url),
    title: { default: app.name, template: `%s · ${app.name}` },
    description: app.description,
    applicationName: app.name,
    openGraph: {
      type: "website",
      locale,
      url: "/",
      siteName: app.name,
      title: app.name,
      description: app.description,
    },
    twitter: { card: "summary_large_image", title: app.name, description: app.description },
    robots: app.public
      ? { index: true, follow: true }
      : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  }
}

/**
 * A page's metadata. Next replaces a parent's `openGraph` and `twitter` rather than merging them, so this repeats the
 * shared fields (`siteName`, `locale`, `type`, the card) that a page setting only its title would silently lose.
 */
export function pageMeta(
  app: AppInfo,
  { title, description, path, image }: { title: string; description: string; path?: string; image?: string },
): Metadata {
  const images = image ? [{ url: image, width: ogSize.width, height: ogSize.height, alt: title }] : undefined
  return {
    title,
    description,
    ...(path && { alternates: { canonical: path } }),
    openGraph: {
      type: "website",
      locale: app.locale ?? "en_US",
      siteName: app.name,
      title,
      description,
      ...(path && { url: path }),
      ...(images && { images }),
    },
    twitter: { card: "summary_large_image", title, description, ...(images && { images }) },
  }
}
