import { SiteNav } from "@/components/home/site-nav";
import { TemplatesSidebar } from "@/components/templates/sidebar";

/* Templates get the site's header and rail, and nothing else: no documentation
 * column, no 1024 measure. A template is the page itself, so it takes the full
 * width it would have in a product, and the footer stays off — a product page
 * does not end in the design system's own footer. */
export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--fc-page-bg)]">
      <SiteNav />
      <div className="flex w-full flex-1 items-start">
        <TemplatesSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
