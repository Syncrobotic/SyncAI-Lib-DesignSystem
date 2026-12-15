import { cn } from "@/lib/utils";
import { Badge } from "@/registry/syncai/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { COMPONENT_PROPS } from "@/components/components/props-data.generated";
import { SectionHeading } from "@/components/components/showcase-section";

/* ---------------------------------------------------------------------------
 * 元件的 props 表。
 *
 * 資料不是手寫的 —— 它從元件自己的型別產生（scripts/build-props.mjs），所以不會
 * 出現「元件改了、表格還在說舊的」。表格只負責把那份資料排出來。
 *
 * 不列 `className` 與 `children`：每個元件都有，列了只會把真正要看的那三四個
 * prop 淹掉。繼承自 DOM 的屬性（onClick、aria-* 之類）也不列，那是 HTML 的事。
 * 這兩條規則寫在產生腳本裡，表格這邊拿到的已經是篩過的。
 * ------------------------------------------------------------------------- */

export function PropsTable({ of }: { of: string[] }) {
  const found = of.map((name) => [name, COMPONENT_PROPS[name]] as const).filter(([, data]) => data);

  if (found.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading title="API" />

      {/* 示範區是白色面板浮在頁面的灰底上；這一段是一塊沒有白卡的灰盤子，表格
          直接躺在上面。少一層，就看得出它不是第九個示範，而是另一種東西 ——
          示範是拿來看的，這張表是拿來查的。 */}
      <div className="flex flex-col gap-10 rounded-xl border border-(--fc-hairline) bg-(--fc-chip-bg) p-6 sm:p-8">
        {found.map(([name, data]) => (
        <div key={name} className="flex flex-col gap-3">
          {/* 一個元件常常由好幾個零件組成，每個零件吃的 prop 不同。零件名當小標，
              讀者才知道這幾個 prop 要寫在哪一層上，而且一個零件一張卡。 */}
          <div className="flex flex-wrap items-baseline gap-3">
            <h3 className="font-mono text-base font-bold text-(--fc-brand-ink)">{`<${name}>`}</h3>
            {/* 自訂幾個、轉發幾個，先講清楚。薄包裝常常轉發十幾個底層的 prop，
                不說的話讀者會以為那些都是這個系統設計的。 */}
            <span className="font-sans text-xs text-(--text-secondary)">
              {data.props.length === 0
                ? "沒有自己的 prop"
                : `${data.props.filter((p) => p.origin === "own").length} 個自訂`}
              {data.props.some((p) => p.origin === "forwarded")
                ? `・${data.props.filter((p) => p.origin === "forwarded").length} 個轉發自底層元件`
                : ""}
              ・其餘比照 HTML 標準屬性
            </span>
          </div>

          {/* 一個 prop 都沒有的元件也要說出來。空白的 API 區跟「忘了寫」長得
              一樣，而「這個元件沒有自己的 prop」本身就是答案 —— 它是一個有樣式
              的標籤，外觀交給 className，行為交給 HTML 標準屬性。 */}
          {data.props.length === 0 ? (
            <p className="font-sans text-sm text-(--text-secondary)">
              這個元件沒有自己的 prop。外觀用 <code className="font-mono text-xs">className</code>{" "}
              調整，其餘的行為跟一般的 HTML 元素一樣。
            </p>
          ) : (
          <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
            {/* table-fixed：宣告的欄寬才算數。auto layout 下每張表各自照自己的
                內容算，所以同一個盤子裡兩張表的 Prop 欄會一個 181 一個 226 ——
                上下對不齊，眼睛得重新找一次欄位在哪。四欄都有宣告寬度，這裡又
                包在可橫捲的框裡，所以固定下來沒有壓縮的風險。 */}
            <Table className="table-fixed">
              <TableHeader>
                {/* 四欄加起來 880，貼著容器的 894 —— table-fixed 下宣告總寬超過
                    容器就會變成橫捲，所以這組數字是量出來的，不是估的。Prop 欄
                    給到 224 是因為最長的 prop 名（deferPointerDownOutside）要
                    194 才放得下，短名字的元件會顯得寬一些，但換到的是整個盤子裡
                    每張表的欄位都對齊。 */}
                <TableRow>
                  <TableHead className="w-56">Prop</TableHead>
                  <TableHead className="w-64">型別</TableHead>
                  <TableHead className="w-28">預設</TableHead>
                  <TableHead className="w-72">說明</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.props.map((prop, index) => (
                  <TableRow
                    key={prop.name}
                    // 轉發的那一段整體壓低一階，並在交界處加一條分隔線。它們是
                    // 能用的，但不是這個系統在說的事 —— 顏色與一條線就夠了，
                    // 不必為它們另外開一張表。壓低用 tertiary 字色而不是透明度：
                    // 70% 會把次要字拉到 3:1。
                    className={cn(
                      prop.origin === "forwarded" && "text-(--text-tertiary)",
                      prop.origin === "forwarded" &&
                        index > 0 &&
                        data.props[index - 1].origin === "own" &&
                        "border-t-2 border-t-(--fc-hairline)",
                    )}
                  >
                    <TableCell className="w-56 align-top">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold">{prop.name}</span>
                        {prop.required ? (
                          <Badge variant="error" tone="soft" size="sm" shape="rounded">
                            必填
                          </Badge>
                        ) : null}
                      </span>
                    </TableCell>
                    {/* 型別字串可以很長（事件處理器、聯集值），所以這一欄允許換行，
                        不是截斷 —— 被截掉的通常正好是你要找的那一個值。 */}
                    <TableCell className="w-64 align-top whitespace-normal">
                      <span className={cn("font-mono text-xs break-words", prop.origin !== "forwarded" && "text-(--text-secondary)")}>{prop.type}</span>
                    </TableCell>
                    <TableCell className="w-28 align-top">
                      {prop.default ? (
                        <span className="font-mono text-xs">{prop.default}</span>
                      ) : (
                        <span className={cn(prop.origin !== "forwarded" && "text-(--text-secondary)")}>—</span>
                      )}
                    </TableCell>
                    <TableCell className="w-72 align-top whitespace-normal">
                      {prop.description ? (
                        <span className="font-sans text-sm leading-[1.5]">{prop.description}</span>
                      ) : (
                        <span className={cn(prop.origin !== "forwarded" && "text-(--text-secondary)")}>—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          )}
        </div>
        ))}
      </div>
    </div>
  );
}
