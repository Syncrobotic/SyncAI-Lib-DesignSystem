import { ogCard as card, ogSize } from "@/registry/syncrobotic/lib/app-metadata"
import { site } from "@/site/config"

export { ogSize }

/** The site's social card: the app-metadata item's card, named "SYNCROBOTIC" on the site's own card, the site elsewhere. */
export const ogCard = ({ kind, title, line }: { kind?: string; title: string; line: string }) =>
  card({ name: kind ? site.name : "SYNCROBOTIC", kind, title, line })
