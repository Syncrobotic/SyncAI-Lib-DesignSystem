"use client";

import { ThemeProvider as NextThemeProvider } from "next-themes";
import type { ComponentProps } from "react";

/**
 *：切主題的瞬間把所有 transition 關掉，換完再開。
 *
 * 站上約有一兩百個元素帶著 transition-colors（按鈕、列、標籤那些為了 hover
 * 而設的），但頁面底、卡片底、框線這些沒有。不關的話按下月亮會看到「一部分
 * 顏色立刻換掉、另一部分花 150ms 慢慢追上來」—— 兩段式的換色看起來就是卡了
 * 一下，而不是一個刻意的淡入。關掉之後整頁同一幀翻面。
 */
export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemeProvider>) {
  return (
    <NextThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange {...props}>
      {children}
    </NextThemeProvider>
  );
}
