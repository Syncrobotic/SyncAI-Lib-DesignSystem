import { searchSite } from "./search-index";
import { COMPONENT_GROUPS } from "@/components/components/component-pages";

/* 搜尋壞掉不會有任何聲音 —— 頁面照常、連結照常，只是打字找不到東西。這幾條守
 * 的是「目錄上的名字跟使用者會打的字不一樣」那幾個元件。 */

describe("searchSite", () => {
  it("用元件自己的名字就找得到", () => {
    expect(searchSite("button")[0]?.title).toBe("Button");
    expect(searchSite("Table")[0]?.title).toBe("Table");
  });

  it("名字跟程式不一樣的那幾個，用程式裡的名字也找得到", () => {
    // 這個元件的檔案與匯出都叫 Alert，目錄上卻是 Inline Alert，為的是跟浮在
    // 畫面上的 Toast 分開。兩種打法都要命中。
    expect(searchSite("alert")[0]?.title).toBe("Inline Alert");
    expect(searchSite("radiogroup")[0]?.title).toBe("Radio");
    expect(searchSite("dropdownmenu")[0]?.title).toBe("Dropdown");
  });

  it("中文找得到", () => {
    expect(searchSite("警示")[0]?.title).toBe("Inline Alert");
    expect(searchSite("麵包屑")[0]?.title).toBe("Breadcrumbs");
    expect(searchSite("單選")[0]?.title).toBe("Radio");
  });

  it("每個元件都進得了索引", () => {
    const total = COMPONENT_GROUPS.reduce((n, g) => n + g.items.length, 0);
    const found = COMPONENT_GROUPS.flatMap((g) => g.items).filter(
      (item) => searchSite(item.label, 50).some((e) => e.href === `/components/${item.slug}`),
    );
    expect(found).toHaveLength(total);
  });
});
