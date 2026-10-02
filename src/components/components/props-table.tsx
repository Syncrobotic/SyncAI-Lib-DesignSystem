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
    <div className="flex flex-col gap-8">
      <SectionHeading title="API" />

      {found.map(([name, data]) => (
        <div key={name} className="flex flex-col gap-3">
          {/* 一個元件常常由好幾個零件組成，每個零件吃的 prop 不同。零件名當小標，
              讀者才知道這幾個 prop 要寫在哪一層上。 */}
          <div className="flex flex-wrap items-baseline gap-3">
            <h3 className="font-mono text-base font-bold text-(--fc-brand-ink)">{`<${name}>`}</h3>
            <span className="font-sans text-xs text-(--text-secondary)">
              {data.props.length} 個 prop・其餘比照 HTML 標準屬性
            </span>
          </div>

          <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">Prop</TableHead>
                  <TableHead className="w-80">型別</TableHead>
                  <TableHead className="w-32">預設</TableHead>
                  <TableHead className="w-96">說明</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.props.map((prop) => (
                  <TableRow key={prop.name}>
                    <TableCell className="w-48 align-top">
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
                    <TableCell className="w-80 align-top whitespace-normal">
                      <span className="font-mono text-xs break-words text-(--text-secondary)">{prop.type}</span>
                    </TableCell>
                    <TableCell className="w-32 align-top">
                      {prop.default ? (
                        <span className="font-mono text-xs">{prop.default}</span>
                      ) : (
                        <span className="text-(--text-secondary)">—</span>
                      )}
                    </TableCell>
                    <TableCell className="w-96 align-top whitespace-normal">
                      {prop.description ? (
                        <span className="font-sans text-sm leading-[1.5]">{prop.description}</span>
                      ) : (
                        <span className="text-(--text-secondary)">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ))}
    </div>
  );
}
