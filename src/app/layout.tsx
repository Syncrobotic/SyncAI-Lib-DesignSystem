import type { Metadata } from "next";
import { Roboto, Smooch_Sans } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const smoochSans = Smooch_Sans({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-smooch-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SyncAI UI Kit",
  description: "Sync-Robotic design system components",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${roboto.variable} ${smoochSans.variable}`}>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
