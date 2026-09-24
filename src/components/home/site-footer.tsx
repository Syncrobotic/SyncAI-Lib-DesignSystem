import { Logo } from "@/components/home/logo";

// 只留有頁面可去的。Changelog 從頁尾拿掉（首頁那張卡本來就指過去），Contact
// Support 沒有對應的窗口，留著等於一顆假按鈕。
const links = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

export function SiteFooter() {
  return (
    <footer className="w-full border-t border-[rgba(83,71,168,0.1)] bg-(--bg-surface) px-6 py-6 sm:px-12">
      <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex flex-col items-start gap-1">
          <Logo variant="footer" />
          <p className="font-sans text-xs text-[var(--fc-nav-muted)]">
            © 2026 Architectural Ledger. All rights reserved.
          </p>
        </div>
        <nav className="font-sans flex flex-wrap gap-8 text-xs text-[var(--fc-nav-muted)]">
          {links.map((link) => (
            <a key={link.label} href={link.href} className="hover:text-(--text-primary)">
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
