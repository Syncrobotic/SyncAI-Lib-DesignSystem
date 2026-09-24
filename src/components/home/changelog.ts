/* 更新紀錄的一份資料，首頁那張卡與 /changelog 共用。兩邊各寫一份的話，改版時
 * 一定會有一邊忘了改。 */
export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  description: string;
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "v1.0.2",
    date: "Jul 24, 2026",
    title: "視覺層次重構",
    description:
      "重寫深色模式的表面階層：高度改由表面亮度表達，不再靠陰影堆疊；語意色與徽章配色對齊設計檔。",
  },
  {
    version: "v1.0.1",
    date: "Feb 10, 2026",
    title: "初版系統規劃",
    description:
      "定義三個品牌共用的 token 結構、元件清單與文件站骨架，第一批基礎元素與表單輸入上線。",
  },
];
