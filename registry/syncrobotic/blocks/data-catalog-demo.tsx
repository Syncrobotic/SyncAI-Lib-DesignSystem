// @syncrobotic/data-catalog-demo v0.61.0 · update: npx shadcn add @syncrobotic/data-catalog-demo --overwrite
"use client"

import { Database, Grid3x3, Plus, ScrollText, ShieldCheck } from "lucide-react"
import { AppShell, type AppNavGroup, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataCatalogContent, type DataCatalogProps } from "@/registry/syncrobotic/blocks/data-catalog"

// DataCatalogContent on sample data in a sample app shell: the data-catalog demo, to see it working or to start a
// prototype.

/** Navigation shared by the data-tool blocks. */
export const dataNav: AppNavGroup[] = [
  {
    items: [
      { label: "Catalog", href: "#catalog", icon: Database },
      { label: "Classes", href: "#classes", icon: Grid3x3 },
      { label: "Releases", href: "#releases", icon: ScrollText },
      { label: "Governance", href: "#governance", icon: ShieldCheck, count: 3 },
    ],
  },
]

/**
 * Datasets one row each, with tier, use and task filters, search, sort and source rows that unfold their label layers;
 * DataCatalogContent drops the sample frame for your own shell. On phones the filters open in a drawer.
 */
export function DataCatalog(props: DataCatalogProps) {
  return (
    <AppShell
      product="DataCore"
      nav={dataNav}
      current="#catalog"
      title="Catalog"
      user={sampleUser}
      actions={
        <Button size="sm">
          <Plus aria-hidden="true" /> New dataset
        </Button>
      }
    >
      <DataCatalogContent {...props} />
    </AppShell>
  )
}
