import type { MetadataRoute } from "next"
import { appManifest } from "@/registry/syncrobotic/lib/app-metadata"
import { site } from "@/site/config"

export default function manifest(): MetadataRoute.Manifest {
  return appManifest(site, { shortName: site.shortName })
}
