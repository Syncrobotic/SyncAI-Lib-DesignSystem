import Image from "next/image";
import { cn } from "@/lib/utils";

const variants = {
  nav: {
    mark: "/brand/syncrobotic-mark-nav.svg",
    wordmark: "/brand/syncrobotic-wordmark-nav.svg",
  },
  footer: {
    mark: "/brand/syncrobotic-mark.svg",
    wordmark: "/brand/syncrobotic-wordmark.svg",
  },
} as const;

export function Logo({
  variant = "nav",
  className,
}: {
  variant?: keyof typeof variants;
  className?: string;
}) {
  const { mark, wordmark } = variants[variant];

  return (
    <span className={cn("flex h-7 items-center gap-2", className)}>
      <Image src={mark} alt="" width={18} height={21} className="h-[21px] w-auto" priority />
      <Image
        src={wordmark}
        alt="SYNCROBOTIC"
        width={88}
        height={9}
        className="h-[9px] w-auto"
        priority
      />
    </span>
  );
}
