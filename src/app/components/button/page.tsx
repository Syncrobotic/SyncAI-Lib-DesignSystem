import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { InstallCommand } from "@/components/install-command";
import { Button } from "@/registry/syncai/ui/button";

function Showcase({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border bg-card p-6 shadow-e1">
        {children}
      </div>
    </section>
  );
}

export default function ButtonPage() {
  return (
    <SiteShell>
      <header className="border-b pb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">Components</span>
        <h1 className="mt-2 font-brand text-5xl font-black tracking-wide">Button</h1>
        <p className="mt-3 max-w-prose text-lg text-muted-foreground">
          A versatile, accessible trigger for actions — six variants, three sizes, plus loading and
          disabled states. Install it straight from the registry.
        </p>
        <div className="mt-6 max-w-xl">
          <InstallCommand command="npx shadcn@latest add http://localhost:3000/r/button.json" />
        </div>
      </header>

      <Showcase title="Variants" desc="Six visual styles for different levels of emphasis.">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </Showcase>

      <Showcase title="Sizes" desc="From compact toolbars to prominent calls to action.">
        <Button size="sm">Small</Button>
        <Button size="default">Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Continue">
          <ArrowRight aria-hidden="true" />
        </Button>
      </Showcase>

      <Showcase title="With icon" desc="Icons align automatically with consistent spacing.">
        <Button>
          Continue
          <ArrowRight aria-hidden="true" />
        </Button>
        <Button variant="outline">
          Continue
          <ArrowRight aria-hidden="true" />
        </Button>
      </Showcase>

      <Showcase
        title="States"
        desc="Loading shows a spinner and blocks interaction; disabled dims the control."
      >
        <Button loading>Loading</Button>
        <Button variant="secondary" loading>
          Saving
        </Button>
        <Button disabled>Disabled</Button>
        <Button variant="outline" disabled>
          Disabled
        </Button>
      </Showcase>
    </SiteShell>
  );
}
