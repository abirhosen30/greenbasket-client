import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)]",
        className
      )}
      {...props}
    />
  );
}
