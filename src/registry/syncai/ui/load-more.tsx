import * as React from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/syncai/ui/button";
import { Spinner } from "@/registry/syncai/ui/spinner";

// SyncAI Component Library › Load More — component set 2684:377.
//
// The foot of a list that loads in batches. Idle: the count and a Secondary
// Small button that says how many come next and how many are left. Loading:
// a Spinner where the button was. End: "Showing all N", no button.

export interface LoadMoreProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** 目前顯示幾筆。 */
  shown: number;
  /** 總共幾筆。 */
  total: number;
  /** 每次多載幾筆。 */
  step: number;
  loading?: boolean;
  onLoadMore: () => void;
}

function LoadMore({ className, shown, total, step, loading = false, onLoadMore, ...props }: LoadMoreProps) {
  const left = Math.max(0, total - shown);
  const next = Math.min(step, left);

  return (
    <div
      data-slot="load-more"
      className={cn("flex flex-col items-center gap-3 py-4 text-center", className)}
      {...props}
    >
      <p aria-live="polite" className="text-[12px]/4 text-(--text-secondary)">
        {left ? `Showing ${shown} of ${total}` : `Showing all ${total}`}
      </p>
      {left ? (
        loading ? (
          <Spinner size="sm" label={`Loading ${next} more…`} />
        ) : (
          <Button variant="secondary" size="sm" onClick={onLoadMore}>
            Show {next} More ({left} Left)
          </Button>
        )
      ) : null}
    </div>
  );
}

export { LoadMore };
