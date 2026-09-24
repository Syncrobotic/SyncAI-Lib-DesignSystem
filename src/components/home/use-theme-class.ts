"use client";

import { useSyncExternalStore } from "react";

/* 跟著 <html> 上的 dark / light class 走。
 *
 * 不用 next-themes 的 resolvedTheme：量過，使用者的主題就是預設值（light）時
 * next-themes 不會再推一次 context，resolvedTheme 一直是 undefined，只有切到 dark
 * 才拿得到值。<html> 的 class 是它自己在維護的，看那個最準。
 *
 * 伺服器端沒有 class 可讀，所以 server snapshot 回 undefined —— 呼叫端自己決定那
 * 一幀要畫什麼。 */
export function useThemeClass() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function snapshot(): "dark" | "light" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function serverSnapshot(): undefined {
  return undefined;
}
