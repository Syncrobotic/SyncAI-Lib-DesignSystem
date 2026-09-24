import { ProsePage, ProseSection } from "@/components/site/prose-page";

export const metadata = {
  title: "隱私權政策",
};

/* 內容都是照這個站實際的行為寫的，不是樣板：沒有後端、沒有分析工具、程式碼裡沒有
 * 任何 localStorage 以外的儲存，字體是 next/font 在建置時打包的（瀏覽時不會向
 * Google 發請求）。日後接了任何一項，這一頁要跟著改。 */
export default function PrivacyPage() {
  return (
    <ProsePage title="隱私權政策">
      <ProseSection title="我們不收集什麼">
        <p>
          這個站沒有登入、沒有表單，也沒有任何會把資料送回伺服器的互動。你在頁面上做的事
          —— 切換主題、展開側邊欄、翻閱元件 —— 都只發生在你的瀏覽器裡。
        </p>
      </ProseSection>

      <ProseSection title="存在你瀏覽器裡的東西">
        <p>
          只有一項：你選的顯示主題（淺色／深色／跟隨系統），存在 localStorage 的{" "}
          <code className="font-mono text-sm text-(--text-primary)">theme</code>{" "}
          這個欄位裡。它只留在你這台裝置上，我們讀不到，也沒有任何地方會把它送出去。清除
          瀏覽器資料就會消失，下次進來會回到跟隨系統。
        </p>
      </ProseSection>

      <ProseSection title="沒有追蹤與分析">
        <p>
          站上沒有安裝任何分析、廣告或行為追蹤工具，也沒有第三方 Cookie。字體是在建置時
          打包進站台的，瀏覽時不會向字體服務發出請求。
        </p>
      </ProseSection>

      <ProseSection title="伺服器紀錄">
        <p>
          代管這個站台的平台可能依它自己的政策保留一般的伺服器存取紀錄（例如 IP 與請求
          時間）。那一部分不由這個站台決定，我們也不會拿它做任何額外的處理。
        </p>
      </ProseSection>

      <ProseSection title="政策更動">
        <p>
          這一頁跟著站台的行為走：日後真的接了分析、加了表單或任何需要傳送資料的功能，會
          先改這一頁再上線。
        </p>
      </ProseSection>
    </ProsePage>
  );
}
