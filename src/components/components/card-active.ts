"use client";

import { createContext, useContext } from "react";

/* 卡片是不是「活著」—— 指標或鍵盤焦點停在它上面。
 *
 * 走 context 而不是 prop，是為了跨越 server / client 的界線：總覽頁是 server
 * component，它可以把 <ComponentPreview …/> 當成一個元素傳給卡片，但沒辦法把
 * 「現在有沒有 hover」這種只有瀏覽器才知道的值傳下去。卡片在 client 端把值放
 * 進 context，預覽自己去讀。
 *
 * 單獨一個檔案是為了避開循環相依：卡片匯入不到預覽（預覽是傳進來的），預覽也
 * 匯入不到卡片。兩邊都只認這裡。
 */
export const CardActive = createContext(false);

export function useCardActive() {
  return useContext(CardActive);
}
