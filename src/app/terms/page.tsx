import { ProsePage, ProseSection } from "@/components/site/prose-page";

export const metadata = {
  title: "服務條款",
};

export default function TermsPage() {
  return (
    <ProsePage title="服務條款">
      <ProseSection title="你可以拿它做什麼">
        <p>
          站上的元件原始碼是給人抄進自己的專案用的 —— 複製、修改、放進你們的產品裡，都在
          預期之內。這個系統的價值在於被用，不在於被保護。
        </p>
      </ProseSection>

      <ProseSection title="品牌資產不在此列">
        <p>
          SYNCROBOTIC 的標誌、名稱與品牌色屬於品牌本身，不隨元件一起授權。把元件用在自己
          的產品上時，請換成你們自己的品牌資產。
        </p>
      </ProseSection>

      <ProseSection title="沒有擔保">
        <p>
          這裡的元件與文件按現況提供。我們會盡力讓它正確，但不保證它適用於你的情境，也不
          為使用它造成的後果負責。上線前請自己測過。
        </p>
      </ProseSection>

      <ProseSection title="規範會變">
        <p>
          設計系統是活的：token、元件的 API 與外觀都會隨版本調整。破壞相容性的改動會進大
          版，其餘收在小版裡，每一版改了什麼寫在更新紀錄裡。
        </p>
      </ProseSection>
    </ProsePage>
  );
}
