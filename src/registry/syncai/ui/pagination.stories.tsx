import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationLink,
  PaginationNext,
  PaginationPageSize,
  PaginationPrevious,
} from "./pagination";

/* ---------------------------------------------------------------------------
 * Pagination 把一長串切成幾頁。它是由小零件組起來的，不是一個「給我總頁數就自
 * 己畫完」的元件 —— 頁碼要顯示幾個、什麼時候收成省略號，每個版面的答案都不一
 * 樣，寫死在元件裡反而綁住呼叫端。
 *
 * 目前這一頁用 `isActive`，它會寫上 `aria-current="page"`，而且是整排裡唯一一
 * 個粗體的。粗體比底色更早被看到，所以就算底色被主題洗淡也還認得出來。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "導航/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：上一頁／下一頁加五個頁碼。 */
export const Playground: Story = {
  render: (args) => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        {[1, 2, 3, 4, 5].map((page) => (
          <PaginationItem key={page}>
            <PaginationLink isActive={page === 2}>{page}</PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

/** 頁數很多時中間收成省略號，但頭尾兩頁一定留著。 */
export const WithEllipsis: Story = {
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationFirst />
        </PaginationItem>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        {[7, 8, 9].map((page) => (
          <PaginationItem key={page}>
            <PaginationLink isActive={page === 8}>{page}</PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>24</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
        <PaginationItem>
          <PaginationLast />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

/** 在第一頁時「上一頁」要停用，不是藏起來 —— 藏起來會讓整排按鈕在換頁時位移。 */
export const AtBoundary: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationFirst disabled />
          </PaginationItem>
          <PaginationItem>
            <PaginationPrevious disabled />
          </PaginationItem>
          {[1, 2, 3].map((page) => (
            <PaginationItem key={page}>
              <PaginationLink isActive={page === 1}>{page}</PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext />
          </PaginationItem>
          <PaginationItem>
            <PaginationLast />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  ),
};

/** 可以運作的版本。頁碼是算出來的，元件只負責畫。 */
export const Interactive: Story = {
  render: () => {
    const total = 8;
    const [page, setPage] = React.useState(3);

    return (
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious disabled={page === 1} onClick={() => setPage((p) => p - 1)} />
          </PaginationItem>
          {Array.from({ length: total }, (_, index) => index + 1).map((value) => (
            <PaginationItem key={value}>
              <PaginationLink isActive={value === page} onClick={() => setPage(value)}>
                {value}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext disabled={page === total} onClick={() => setPage((p) => p + 1)} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    );
  },
};

/** 每頁筆數的下拉。它是獨立的一塊，常見的排法是放在分頁列的另一端。 */
export const PageSize: Story = {
  render: () => {
    const [size, setSize] = React.useState(20);

    return (
      <div className="flex w-[40rem] items-center justify-between">
        <PaginationPageSize value={size} onValueChange={setSize} suffix=" 筆" label="每頁顯示" />
        <Pagination className="w-fit">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious />
            </PaginationItem>
            {[1, 2, 3].map((page) => (
              <PaginationItem key={page}>
                <PaginationLink isActive={page === 1}>{page}</PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    );
  },
};
