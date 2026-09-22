import { redirect } from "next/navigation";
import { PATTERN_PAGES } from "@/components/patterns/patterns";

/** Patterns has no index of its own: the header sends people straight to the
 *  first family, the way Components sends them to Button. This exists only so
 *  the bare /patterns URL still lands somewhere instead of 404ing. */
export default function PatternsIndexPage() {
  redirect(`/patterns/${PATTERN_PAGES[0].slug}`);
}
