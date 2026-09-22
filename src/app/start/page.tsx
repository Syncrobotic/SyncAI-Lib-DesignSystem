import React from "react";
import { SiteNav } from "@/components/home/site-nav";
import { SiteFooter } from "@/components/home/site-footer";
import { ComponentsSidebar } from "@/components/components/sidebar";

export const metadata = {
  title: "開始使用",
};

export default function StartPage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--fc-page-bg)]">
      <SiteNav />

      <main className="w-full flex gap-8 py-24">
        <ComponentsSidebar />

        {/* Content area is centered with max width; add left padding on large screens to avoid overlap with fixed sidebar */}
        <div className="flex-1">
          <div className="mx-auto w-full max-w-[1600px] px-6 sm:px-12 lg:pl-64">
            <div className="max-w-3xl text-left p-8 mx-auto bg-white/0">
              <h1 className="text-[32px] font-bold mb-4">開始使用</h1>
              <p className="text-lg text-[var(--neutral-700)]">
                歡迎使用 SyncAI 設計系統範例。此頁面可放置安裝、使用說明或快速上手導引。
              </p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
