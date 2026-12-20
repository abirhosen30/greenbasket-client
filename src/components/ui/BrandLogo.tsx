import Link from "next/link";
import { ShoppingBasket } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  inverted?: boolean;
  className?: string;
}

export function BrandLogo({ href = "/", inverted = false, className }: BrandLogoProps) {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "GreenBasket";

  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5 group", className)}
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105",
          inverted
            ? "bg-white/10 text-white"
            : "bg-[var(--gb-primary)] text-white"
        )}
      >
        <ShoppingBasket className="h-5 w-5" />
      </span>
      <span
        className={cn(
          "font-serif text-xl font-semibold tracking-tight",
          inverted ? "text-white" : "text-[var(--gb-text-primary)]"
        )}
      >
        {appName}
      </span>
    </Link>
  );
}
