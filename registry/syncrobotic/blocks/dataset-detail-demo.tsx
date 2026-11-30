// @syncrobotic/dataset-detail-demo v0.61.0 · update: npx shadcn add @syncrobotic/dataset-detail-demo --overwrite
"use client"

import { dataNav } from "@/registry/syncrobotic/blocks/data-catalog-demo"
import { AppShell, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { DatasetDetailContent, type DatasetDetailProps } from "@/registry/syncrobotic/blocks/dataset-detail"

// DatasetDetailContent on sample data in a sample app shell: the dataset-detail demo, to see it working or to start a
// prototype.

/**
 * One dataset: release verdict, open issues, counts and splits, an annotated browse grid with layer toggles, lineage
 * and compliance; DatasetDetailContent drops the sample frame. It says what the dataset is, whether it may enter a
 * release and why, and where it came from and where it goes.
 */
export function DatasetDetail(props: DatasetDetailProps) {
  return (
    <AppShell product="DataCore" nav={dataNav} current="#catalog" title="Catalog" user={sampleUser}>
      <DatasetDetailContent {...props} />
    </AppShell>
  )
}
