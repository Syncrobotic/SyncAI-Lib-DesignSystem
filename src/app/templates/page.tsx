import { redirect } from "next/navigation";
import { TEMPLATE_PAGES } from "@/components/templates/templates";

/** Templates has no index of its own: the header goes straight to the first
 *  one. This exists so the bare /templates URL still lands somewhere. */
export default function TemplatesIndexPage() {
  redirect(`/templates/${TEMPLATE_PAGES[0].slug}`);
}
