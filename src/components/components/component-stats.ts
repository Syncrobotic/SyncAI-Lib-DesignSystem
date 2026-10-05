import { COMPONENT_PROPS } from "@/components/components/props-data.generated";

/* ---------------------------------------------------------------------------
 * 從 props 表算出來的幾個數字，給總覽頁的說明文字用。
 *
 * 「44 個元件」只說了一半：一個元件底下還有尺寸、語意色、實心與淡色這些選擇，
 * 而那才是這個庫實際的規模。這裡把它數出來。
 *
 * 數的是「從幾個固定選項裡挑一個」的那種 prop —— 型別是一串字串字面值的聯集
 * （`"sm" | "md" | "lg"`）。布林的開關不算：那是開或關，不是一種樣式。
 *
 * 只數這個系統自己宣告的（origin own）。從 Radix 轉發過來的那些是底層的逃生口，
 * 不是這個設計系統在提供的樣式。
 * ------------------------------------------------------------------------- */

/** `"a" | "b"`，可能帶一個 `| null`（cva 的 variant 會）。 */
const LITERAL_UNION = /^"[^"]*"(\s*\|\s*"[^"]*")+$/;

function optionsOf(type: string) {
  const bare = type.replace(/\s*\|\s*null$/, "").trim();
  if (!LITERAL_UNION.test(bare)) return 0;
  return bare.split("|").length;
}

/**
 * 整個庫一共提供幾個變體選項。
 *
 * 加總而不是相乘：Button 的 5 個外觀與 4 個尺寸是 9 個選擇，不是 20 種成品。
 * 相乘得到的數字大得多，但它數的是排列組合，不是這個系統設計過的樣式。
 */
export const VARIANT_OPTION_COUNT = Object.values(COMPONENT_PROPS).reduce(
  (total, component) =>
    total +
    component.props.reduce(
      (n, prop) => n + (prop.origin === "own" ? optionsOf(prop.type) : 0),
      0,
    ),
  0,
);

/* ---------------------------------------------------------------------------
 * 每個元件各自有幾個變體選項，給側邊欄用。
 *
 * props 表是以匯出的型別為單位的（Accordion、AccordionItem、AccordionTrigger
 * 各一筆），而側邊欄的單位是元件，所以這裡照檔案彙總 —— 一個元件就是一個檔案，
 * 它匯出的所有零件加起來才是這個元件提供的選擇。
 * ------------------------------------------------------------------------- */

const byFile = new Map<string, number>();
for (const component of Object.values(COMPONENT_PROPS)) {
  const file = component.file.split("/").pop()?.replace(/\.tsx$/, "") ?? "";
  const n = component.props.reduce(
    (total, prop) => total + (prop.origin === "own" ? optionsOf(prop.type) : 0),
    0,
  );
  byFile.set(file, (byFile.get(file) ?? 0) + n);
}

/** 這個元件提供幾個變體選項。沒有變體的回 0，呼叫端自己決定要不要畫。 */
export function variantCount(item: { slug: string; source?: string }) {
  return byFile.get(item.source ?? item.slug) ?? 0;
}
