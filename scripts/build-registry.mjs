import { readFileSync, existsSync } from "node:fs";

const reg = JSON.parse(readFileSync("registry.json", "utf8"));
let ok = true;
for (const item of reg.items) {
  for (const f of item.files) {
    if (!existsSync(f.path)) {
      console.error(`[registry] missing file: ${f.path} (item: ${item.name})`);
      ok = false;
    }
  }
}
if (!ok) process.exit(1);
console.log(`[registry] validated ${reg.items.length} item(s).`);
