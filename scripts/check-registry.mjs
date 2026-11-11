import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/* ---------------------------------------------------------------------------
 * 檢查 registry 拉下去是不是真的能用。
 *
 * 這裡抓的是只有「別人安裝時」才會現形的錯：元件 A 的原始碼 import 了元件 B，
 * 但 registry.json 沒把 B 列進 registryDependencies。在這個 repo 裡 A 永遠編得
 * 過，因為 B 就在隔壁；可是 `shadcn add A` 只會把 A 搬過去，對方的專案少了 B，
 * 一安裝就壞。
 *
 * 2026-11 第一次跑就抓到五個：breadcrumb 少 dropdown-menu、data-grid 少
 * search-input、popover 少 menu、statistic 少 chart、time-picker 少 date-picker。
 * ------------------------------------------------------------------------- */

const OUT = "public/r";

/* 發布出去的相依是絕對網址（見 link-registry.mjs），本地的 registry.json 則是
 * 裸名字。這裡查的是發布產物，所以把兩種都正規化成名字再比。 */
const nameOf = (dep) => (dep.startsWith("http") ? (dep.split("/").pop() ?? "").replace(/\.json$/, "") : dep);

const items = new Map();
for (const file of readdirSync(OUT).filter((f) => f.endsWith(".json"))) {
  const entry = JSON.parse(readFileSync(join(OUT, file), "utf8"));
  items.set(entry.name, entry);
}

const problems = [];

for (const [name, entry] of items) {
  for (const file of entry.files ?? []) {
    if (!existsSync(file.path)) problems.push(`${name}: 檔案不存在 ${file.path}`);
  }
  for (const dep of entry.registryDependencies ?? []) {
    if (!items.has(nameOf(dep))) {
      problems.push(`${name}: registryDependencies 指向不存在的 ${dep}`);
    }
  }
}

for (const [name, entry] of items) {
  const declared = new Set((entry.registryDependencies ?? []).map(nameOf));
  for (const file of entry.files ?? []) {
    if (!existsSync(file.path)) continue;
    const source = readFileSync(file.path, "utf8");
    for (const [, dep] of source.matchAll(/from "@\/registry\/syncai\/ui\/([a-z-]+)"/g)) {
      if (dep !== name && !declared.has(dep)) {
        problems.push(`${name}: 原始碼 import 了 ${dep}，但沒列進 registryDependencies`);
      }
    }
  }
}

const unique = [...new Set(problems)];
if (unique.length) {
  console.error(`[registry] ${unique.length} 個問題：`);
  for (const p of unique) console.error("  " + p);
  process.exit(1);
}
console.log(`[registry] ${items.size} 個項目，相依與檔案都對得上`);
