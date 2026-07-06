import Link from "next/link";
import { ArrowRight, Blocks, Palette, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/registry/syncai/ui/button";

const features = [
  {
    href: "/foundations",
    icon: Palette,
    title: "Foundations",
    desc: "Color scales, typography, radius and elevation tokens synced from Figma.",
  },
  {
    href: "/components/button",
    icon: Blocks,
    title: "Components",
    desc: "Accessible React primitives distributed through a shadcn registry.",
  },
];

const stack = ["Next.js 16", "Tailwind v4", "shadcn registry", "Radix UI", "WCAG AA"];

export default function Home() {
  return (
    <SiteShell>
      <section className="flex flex-col items-start">
        <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-e1">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          Sync-Robotic Design System
        </span>

        <h1 className="mt-6 font-brand text-6xl font-black leading-[0.95] tracking-wide sm:text-7xl">
          SyncAI UI Kit
        </h1>

        <p className="mt-5 max-w-prose text-lg leading-relaxed text-muted-foreground">
          A production-grade component library for Sync-Robotic products. Built on Next.js,
          Tailwind v4 and shadcn, distributed through a versioned registry so every app stays in
          sync.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/foundations">
              Explore Foundations
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/components/button">View components</Link>
          </Button>
        </div>

        <ul className="mt-8 flex flex-wrap gap-2">
          {stack.map((item) => (
            <li
              key={item}
              className="rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-2">
        {features.map((feature) => (
          <Link
            key={feature.href}
            href={feature.href}
            className="group flex flex-col rounded-lg border bg-card p-6 shadow-e1 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-e3"
          >
            <span className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <feature.icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold">{feature.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
              Browse
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        ))}
      </section>
    </SiteShell>
  );
}
