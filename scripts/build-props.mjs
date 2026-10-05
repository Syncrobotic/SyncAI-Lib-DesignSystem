import { writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

/* ---------------------------------------------------------------------------
 * 從元件原始碼抽出 props 表。
 *
 * 文件站上「這個元件吃哪些 prop」一直只存在於原始碼裡，讀者要自己去翻。手寫一份
 * 表格的話，改了元件沒改表格就開始說謊 —— 所以這裡用 TypeScript 的型別檢查器直
 * 接問同一份型別，產生出來的檔案進版控，CI 會驗它有沒有過期。
 *
 * 三個來源要分開處理：
 *  - 介面自己宣告的成員（asChild、loading…）→ 要列。
 *  - `VariantProps<typeof xVariants>` 展開的 cva 變體（variant、size…）→ 要列，
 *    而且它的型別字串就是所有可選值。
 *  - 從 React.ButtonHTMLAttributes 之類繼承來的 DOM 屬性 → 不列。那是 HTML 的
 *    事，不是這個設計系統的事，列出來只會把真正要看的三四個 prop 淹掉。
 * 分辨方式是看那個成員「宣告在哪個檔案」：@types/react 來的就跳過。
 *
 * 預設值不在型別裡，在函式參數的解構上（`variant = "default"`），所以另外走一次
 * AST 把它撈出來。
 * ------------------------------------------------------------------------- */

const UI_DIR = "src/registry/syncai/ui";
const OUT = "src/components/components/props-data.generated.ts";

const files = readdirSync(UI_DIR)
  .filter((f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"))
  .map((f) => join(UI_DIR, f));

const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile).config;
const parsed = ts.parseJsonConfigFileContent(config, ts.sys, process.cwd());
const program = ts.createProgram(files, { ...parsed.options, noEmit: true });
const checker = program.getTypeChecker();

/** @types/react 的 DOM 屬性不是這個系統要說明的東西。 */
const isForeign = (decl) => {
  const file = decl?.getSourceFile()?.fileName ?? "";
  return file.includes("/node_modules/@types/react/") || file.includes("/node_modules/typescript/");
};

/** 型別字串太長就折行讀不了；聯集值逐一列出來，其他的照原樣。
 *
 *  具名別名要展開。`status: StepperStatus` 在表上只是一個名字，讀者還得去翻它
 *  是哪幾個值；而那幾個值正是這一欄要回答的事。TypeScript 預設會保留別名，所以
 *  這裡自己走聯集的成員，確認它們都是字串字面值之後再接起來。
 *
 *  只展開「全是字串字面值」的聯集。混了物件或函式的聯集展開只會更難讀，那種就
 *  讓別名留著。 */
function renderType(type) {
  if (type.isUnion?.()) {
    const literals = type.types.filter((member) => member.isStringLiteral?.());
    const rest = type.types.filter((member) => !member.isStringLiteral?.());
    const nullish = rest.every(
      (member) => (member.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined)) !== 0,
    );
    if (literals.length > 1 && nullish) {
      const values = literals.map((member) => JSON.stringify(member.value)).join(" | ");
      const hasNull = rest.some((member) => (member.flags & ts.TypeFlags.Null) !== 0);
      return hasNull ? `${values} | null` : values;
    }
  }
  const text = checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
  return text.replace(/ \| undefined$/, "").replace(/\s+/g, " ").trim();
}

/**
 * cva 變體群組上的說明。
 *
 * `variant`、`size`、`tone` 這些 prop 是 `VariantProps<typeof xVariants>` 展開
 * 來的，它們在介面上沒有自己的成員，所以掛不了 JSDoc —— 型別檢查器問不出任何
 * 說明。但定義就在同一個檔案裡的 cva 呼叫上，註解寫在那裡離定義最近，也最不會
 * 跟著漂走。這裡把它撈出來補上。
 */
function variantDocs(sourceFile) {
  const out = {};
  const visit = (node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "cva") {
      for (const arg of node.arguments) {
        if (!ts.isObjectLiteralExpression(arg)) continue;
        const variants = arg.properties.find(
          (prop) => ts.isPropertyAssignment(prop) && prop.name.getText(sourceFile) === "variants",
        );
        if (!variants || !ts.isPropertyAssignment(variants) || !ts.isObjectLiteralExpression(variants.initializer)) continue;
        for (const group of variants.initializer.properties) {
          const name = group.name?.getText(sourceFile);
          if (!name) continue;
          const ranges = ts.getLeadingCommentRanges(sourceFile.text, group.pos) ?? [];
          const doc = ranges
            .map((r) => sourceFile.text.slice(r.pos, r.end))
            .filter((text) => text.startsWith("/**"))
            .map((text) =>
              text
                .replace(/^\/\*\*|\*\/$/g, "")
                .split("\n")
                .map((line) => line.replace(/^\s*\*\s?/, "").trim())
                .join(" ")
                .replace(/\s+/g, " ")
                .trim(),
            )
            .join(" ");
          if (doc) out[name] = doc;
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return out;
}

/** 函式參數解構上的預設值：`{ variant = "default", loading = false }`。 */
function defaultsFor(sourceFile, componentName) {
  const out = {};
  const visit = (node) => {
    const name = ts.isFunctionDeclaration(node) ? node.name?.text : undefined;
    if (name === componentName && node.parameters.length > 0) {
      const binding = node.parameters[0].name;
      if (ts.isObjectBindingPattern(binding)) {
        for (const el of binding.elements) {
          if (el.initializer && ts.isIdentifier(el.name)) {
            out[el.name.text] = el.initializer.getText(sourceFile);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return out;
}

const components = {};

/** 這個檔案 `export { ... }` 出去的名字。沒被匯出的函式是內部零件，不列。 */
function exportedNames(sourceFile) {
  const names = new Set();
  ts.forEachChild(sourceFile, (node) => {
    if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
      for (const el of node.exportClause.elements) names.add(el.name.text);
    }
    if (node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if (ts.isFunctionDeclaration(node) && node.name) names.add(node.name.text);
    }
  });
  return names;
}

for (const file of files) {
  const sourceFile = program.getSourceFile(file);
  if (!sourceFile) continue;
  const exported = exportedNames(sourceFile);

  ts.forEachChild(sourceFile, (node) => {
    // 從元件函式的第一個參數取型別，而不是從具名的 *Props 介面取。這個專案裡兩
    // 種寫法都有 —— 複雜的元件有 `export interface XProps`，而 Radix 的薄包裝
    // 直接把型別寫在簽名上（`{ bordered }: React.ComponentProps<"table"> & {…}`）。
    // 參數型別是兩者的交集，所以只問它一次就夠。
    if (!ts.isFunctionDeclaration(node) || !node.name) return;
    const componentName = node.name.text;
    if (!/^[A-Z]/.test(componentName) || !exported.has(componentName)) return;
    const param = node.parameters[0];
    if (!param?.type) return;

    const type = checker.getTypeAtLocation(param);
    const defaults = defaultsFor(sourceFile, componentName);
    const cvaDocs = variantDocs(sourceFile);

    const props = [];
    for (const symbol of checker.getPropertiesOfType(type)) {
      const decl = symbol.declarations?.[0];
      if (isForeign(decl)) continue;
      if (symbol.name === "className" || symbol.name === "children") continue;

      const propType = checker.getTypeOfSymbolAtLocation(symbol, decl ?? node);
      const docs = ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, " ").trim();
      // 這個 prop 是這個設計系統自己加的，還是從底層套件（Radix 之類）轉發的。
      // 兩種都該列 —— 轉發的確實能用 —— 但不該混在一起：薄包裝常常轉發十幾個
      // 底層的逃生口，混排會把這個系統真正加的那三四個淹掉。
      const declaredHere = (decl?.getSourceFile()?.fileName ?? "").includes("src/registry/");
      props.push({
        origin: declaredHere ? "own" : "forwarded",
        name: symbol.name,
        type: renderType(propType),
        required: !(symbol.flags & ts.SymbolFlags.Optional),
        default: defaults[symbol.name] ?? null,
        description: docs || cvaDocs[symbol.name] || null,
      });
    }
    // 一個 prop 都沒有的零件照樣收進來。頁面上「沒有 API 區」跟「這個元件沒有
    // 自己的 prop」看起來一模一樣，而那是兩件事 —— 前者是漏掉了，後者是答案。
    // Skeleton 就是後者：它是一個有樣式的 div，尺寸與形狀由 className 決定。

    // 自訂的排前面，再來才是轉發的；同一組裡必填優先。字母序會把成對的 prop
    // 拆開，所以組內維持原始碼順序。
    props.sort(
      (a, b) =>
        Number(b.origin === "own") - Number(a.origin === "own") || Number(b.required) - Number(a.required),
    );
    components[componentName] = { file: file.replace(/\\/g, "/"), props };
  });
}

const header = `// 由 scripts/build-props.mjs 產生，不要手改。
// 來源是 ${UI_DIR} 裡每個元件匯出的 *Props 型別；改了元件就重跑 \`pnpm props:build\`。
// CI 會重跑一次並比對，所以忘了重跑會被擋下來。

export type PropRow = {
  /** own = 這個設計系統宣告的；forwarded = 從底層套件轉發的。 */
  origin: "own" | "forwarded";
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  description: string | null;
};

export type ComponentProps = { file: string; props: PropRow[] };

export const COMPONENT_PROPS: Record<string, ComponentProps> = `;

writeFileSync(OUT, header + JSON.stringify(components, null, 2) + ";\n", "utf8");

const total = Object.values(components).reduce((n, c) => n + c.props.length, 0);
console.log(`[props] ${Object.keys(components).length} 個型別、${total} 個 prop → ${OUT}`);
