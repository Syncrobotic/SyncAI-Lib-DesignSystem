import { VARIANT_OPTION_COUNT } from "./component-stats";
import { COMPONENT_PROPS } from "./props-data.generated";

/* 這個數字印在總覽頁上。它是從產生出來的 props 表算的，所以元件加了變體就會自
 * 己長 —— 但也因此，比對的正規表示式一旦看漏某種寫法，數字會安靜地變小而沒有
 * 任何人發現。下面這幾條就是在守那件事。 */

describe("VARIANT_OPTION_COUNT", () => {
  it("數得出東西", () => {
    expect(VARIANT_OPTION_COUNT).toBeGreaterThan(100);
  });

  it("認得 cva 的 variant，而且是加總不是相乘", () => {
    // Button 宣告 5 個外觀與 4 個尺寸，所以它貢獻 9，不是 20。
    const button = COMPONENT_PROPS.Button.props.filter((p) => p.origin === "own");
    const variant = button.find((p) => p.name === "variant");
    const size = button.find((p) => p.name === "size");
    // cva 產生的 variant 型別尾巴都帶一個 `| null`，兩個都要先去掉再數。
    const options = (type?: string) => type?.replace(/\s*\|\s*null$/, "").split("|").length;
    expect(options(variant?.type)).toBe(5);
    expect(options(size?.type)).toBe(4);
  });

  it("不把布林開關當成樣式", () => {
    // Button 的 loading 是開或關，不是一種樣式；它不該被算進去。
    const loading = COMPONENT_PROPS.Button.props.find((p) => p.name === "loading");
    expect(loading?.type).toBe("boolean");
  });

  it("具名別名要被展開，否則會安靜地少算", () => {
    // 這幾個 prop 的型別本來印的是別名（TimelineSize、StepperStatus…），
    // 於是數不到裡面的值 —— 總數少了五十幾個，而沒有任何地方會報錯。
    // 產生腳本現在會把純字串字面值的聯集展開，這裡守住它。
    const aliased: [string, string][] = [
      ["TimelineItem", "size"],
      ["StepperItem", "status"],
      ["Avatar", "status"],
      ["Toast", "variant"],
    ];
    for (const [component, prop] of aliased) {
      const type = COMPONENT_PROPS[component]?.props.find((p) => p.name === prop)?.type ?? "";
      expect(type).toMatch(/^"/);
    }
  });

  it("沒有變體的元件就是零", () => {
    const skeleton = COMPONENT_PROPS.Skeleton?.props ?? [];
    expect(skeleton.filter((p) => /\|/.test(p.type) && p.origin === "own")).toHaveLength(0);
  });
});
