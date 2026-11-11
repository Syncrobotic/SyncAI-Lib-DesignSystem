import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/* ---------------------------------------------------------------------------
 * 把 registryDependencies 從裸名字改寫成絕對網址。
 *
 * 這一步不做的話，整套 registry 會安靜地裝錯元件。shadcn 的 CLI 看到
 * `registryDependencies: ["dropdown-menu"]` 會去**官方** registry 找，而不是
 * 這裡 —— 於是裝 SyncAI 的 breadcrumb 會配上 shadcn 的 dropdown-menu，兩份長
 * 得不一樣（量過：9500 對 8408 bytes），而且沒有任何警告。所有跟官方撞名的元
 * 件都會這樣：button、input、select、table、checkbox、pagination…
 *
 * registry.json 維持裸名字，好讀，也不綁在某個網域上；要指到哪裡是發布時才決
 * 定的事，所以改寫發生在這裡，對象是 shadcn build 產出的 public/r/*.json。
 *
 * 網址從 REGISTRY_URL 來。沒給的話用 registry.json 的 homepage，而那個預設是
 * localhost —— 本機測得過，但發布前一定要設對，否則別人拉到的是你的電腦。
 * ------------------------------------------------------------------------- */

const OUT = "public/r";
const registry = JSON.parse(readFileSync("registry.json", "utf8"));
const base = (process.env.REGISTRY_URL ?? registry.homepage).replace(/\/$/, "");

const names = new Set(registry.items.map((item) => item.name));
let rewritten = 0;

for (const file of readdirSync(OUT).filter((f) => f.endsWith(".json"))) {
  const path = join(OUT, file);
  const entry = JSON.parse(readFileSync(path, "utf8"));
  const deps = entry.registryDependencies ?? [];
  if (!deps.length) continue;

  const linked = deps.map((dep) => {
    // 已經是網址的放著；不是這個 registry 的項目也放著 —— 那是刻意要用官方的。
    if (dep.startsWith("http")) return dep;
    if (!names.has(dep)) return dep;
    rewritten += 1;
    return `${base}/r/${dep}.json`;
  });

  if (linked.some((dep, i) => dep !== deps[i])) {
    entry.registryDependencies = linked;
    writeFileSync(path, `${JSON.stringify(entry, null, 2)}\n`);
  }
}

console.log(`[registry] linked ${rewritten} dependencies to ${base}`);
if (base.includes("localhost")) {
  console.warn("[registry] 注意：目前指向 localhost，發布前要設 REGISTRY_URL");
}
