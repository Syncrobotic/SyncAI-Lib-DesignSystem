"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function PreviewPanel({
  dark,
  className,
  children,
}: {
  dark?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[240px] items-center justify-center rounded-[24px] border p-10",
        dark
          ? "dark border-(--neutral-700) bg-(--neutral-900) shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]"
          : "light border-(--neutral-100) bg-white shadow-[0_1px_1px_0_rgba(0,0,0,0.05)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ShowcaseSection({
  title,
  code,
  children,
}: {
  title: string;
  code: string;
  children: React.ReactNode;
}) {
  const [tab, setTab] = useState<"preview" | "code">("preview");

  return (
    <section className="flex w-full flex-col gap-8">
      <div className="flex items-center justify-between border-b border-(--fc-section-rule) pb-[9px]">
        <h2 className="font-ui text-xl font-bold tracking-[-0.02px] text-(--neutral-800)">{title}</h2>
        <div className="inline-flex items-center rounded-lg border border-white/60 bg-primary/[0.06] p-[5px] shadow-[0_1px_2px_0_rgba(0,0,0,0.1)] backdrop-blur-md">
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={cn(
              "rounded-lg px-6 py-[13px] font-ui text-xs font-bold uppercase tracking-[1.1px] transition-colors",
              tab === "preview"
                ? "bg-gradient-to-br from-[#3b2e8f] to-[#5347a8] text-white shadow-[0_10px_15px_-3px_rgba(59,46,143,0.2)]"
                : "text-(--neutral-500) hover:text-(--neutral-800)",
            )}
          >
            Preview
          </button>
          <button
            type="button"
            onClick={() => setTab("code")}
            className={cn(
              "rounded-lg px-6 py-2 font-ui text-xs font-bold tracking-[0.132px] transition-colors",
              tab === "code"
                ? "bg-gradient-to-br from-[#3b2e8f] to-[#5347a8] text-white shadow-[0_10px_15px_-3px_rgba(59,46,143,0.2)]"
                : "text-(--neutral-500) hover:text-(--neutral-800)",
            )}
          >
            Code
          </button>
        </div>
      </div>

      {tab === "preview" ? (
        <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2">{children}</div>
      ) : (
        <pre className="w-full overflow-x-auto rounded-[16px] border border-(--neutral-700) bg-(--neutral-900) p-6 font-mono text-xs leading-relaxed text-(--neutral-100)">
          <code>{code}</code>
        </pre>
      )}
    </section>
  );
}
