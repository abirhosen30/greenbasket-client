import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "neutral" | "success" | "warning" | "danger" | "primary";
}

const badgeVariants: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-[#EFEFE9] text-[var(--gb-text-secondary)]",
  success: "bg-[var(--gb-success-bg)] text-[var(--gb-success-text)]",
  warning: "bg-[var(--gb-warning-bg)] text-[var(--gb-warning-text)]",
  danger: "bg-[var(--gb-danger-bg)] text-[var(--gb-danger-text)]",
  primary: "bg-[var(--gb-primary)] text-white",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        badgeVariants[variant],
        className
      )}
      {...props}
    />
  );
}
