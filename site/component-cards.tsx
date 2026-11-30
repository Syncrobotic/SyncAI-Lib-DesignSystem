"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppearItem, Reveal } from "./appear"

// The /docs/components grid. A client component so the page's React payload carries each card as its three strings, not
// as the card's elements a second time beside the HTML; the card's look is CSS (.component-cards in app/globals.css), so
// none of its class strings are repeated on 110 cards either.

/** A card: the component's name (its page), title and description. */
export type CardData = [name: string, title: string, description: string]

// The card's width: a third of the column on wide screens, half from md, the column (the screen less the page's 1 rem
// gutters) on a phone. 1x screens take the 400 px picture; a phone at 2x or more takes the 800, as the 400 blurs there.
const sizes = "(min-width: 1024px) 18rem, (min-width: 768px) 45vw, calc(100vw - 2rem)"

/**
 * A component's picture: its first story, cropped and framed, taken by scripts/thumbs.mjs (npm run thumbs). One file per
 * theme; a lazy picture that is hidden (the other theme's) is never fetched. Decorative: the card's title and description
 * are the link's name. The page's first card (`priority`) is its largest paint on a phone: fetched at once and first, both
 * themes, since which one shows is known only once the theme class is set.
 */
function Thumb({ name, priority }: { name: string; priority: boolean }) {
  const load = priority ? ({ loading: "eager", fetchPriority: "high" } as const) : ({ loading: "lazy" } as const)
  const img = (theme: "light" | "dark") => (
    <img
      src={`/thumbs/components/${name}-${theme}-400.webp`}
      srcSet={`/thumbs/components/${name}-${theme}-400.webp 400w, /thumbs/components/${name}-${theme}-800.webp 800w`}
      sizes={sizes}
      alt=""
      width={400}
      height={250}
      {...load}
      decoding="async"
    />
  )
  return (
    <>
      {img("light")}
      {img("dark")}
    </>
  )
}

/**
 * As a block's card on /blocks: the picture is framed (it is a picture of the component); the words under it are not boxed.
 * A card's page is prefetched on intent (a pointer over it or a finger on it, keyboard focus), not as it scrolls into
 * view: scrolling the whole index on a phone prefetched every page. `priority` marks the page's first grid.
 */
export function ComponentCards({ cards, priority = false }: { cards: CardData[]; priority?: boolean }) {
  const router = useRouter()
  return (
    <Reveal className="component-cards">
      {cards.map(([name, title, description], i) => {
        const href = `/docs/components/${name}`
        const intent = () => router.prefetch(href)
        return (
          <AppearItem key={name}>
            <Link href={href} prefetch={false} onPointerEnter={intent} onFocus={intent}>
              <div className="specimen">
                <Thumb name={name} priority={priority && i === 0} />
              </div>
              <div>
                <span>{title}</span>
                {/* The whole description: a clamp cut it mid-word, and none is longer than three sentences. */}
                {description && <span>{description}</span>}
              </div>
            </Link>
          </AppearItem>
        )
      })}
    </Reveal>
  )
}
