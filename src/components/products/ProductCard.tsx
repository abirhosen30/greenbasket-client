"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: string) => void;
  actionVariant?: "add" | "details";
}

export function ProductCard({
  product,
  onAddToCart,
  actionVariant = "add",
}: ProductCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const hasDiscount =
    typeof product.discountedPrice === "number" &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.regularPrice;

  const activePrice = hasDiscount ? product.discountedPrice! : product.regularPrice;
  const discountPct = hasDiscount
    ? Math.round(((product.regularPrice - activePrice) / product.regularPrice) * 100)
    : 0;
  const inStock = product.stockQty > 0;

  return (
    <motion.article
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.18 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] transition-colors hover:border-[var(--gb-border-strong)]"
    >
      <Link href={`/products/${product._id}`} className="relative block aspect-[4/3] w-full overflow-hidden bg-[#F1F2EC]">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {hasDiscount ? <Badge variant="warning">{discountPct}% OFF</Badge> : null}
          {!inStock ? <Badge variant="danger">Out of Stock</Badge> : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--gb-text-secondary)]">
          <span className="truncate font-medium">{product.categoryName}</span>
          <span className="shrink-0">{product.unit}</span>
        </div>

        <Link href={`/products/${product._id}`} className="mt-1.5 block">
          <h3 className="line-clamp-1 font-serif text-base sm:text-lg font-semibold text-[var(--gb-text-primary)] group-hover:text-[var(--gb-primary)]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-0.5 truncate text-xs text-[var(--gb-text-muted)]">
          {product.storeName}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="font-mono text-base font-semibold text-[var(--gb-text-primary)]">
              {formatCurrency(activePrice)}
            </span>
            {hasDiscount ? (
              <span className="font-mono text-xs text-[var(--gb-text-muted)] line-through">
                {formatCurrency(product.regularPrice)}
              </span>
            ) : null}
          </div>

          {actionVariant === "details" ? (
            <div className="flex items-center gap-1.5">
              <Link href={`/products/${product._id}`}>
                <Button variant="outline" size="sm">
                  View Details
                </Button>
              </Link>
              {onAddToCart ? (
                <Button
                  variant="primary"
                  size="icon"
                  disabled={!inStock}
                  onClick={() => onAddToCart(product._id)}
                  aria-label={`Add ${product.name} to cart`}
                >
                  <ShoppingCart className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
          ) : (
            <Button
              variant="primary"
              size="sm"
              disabled={!inStock}
              onClick={() => onAddToCart?.(product._id)}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {inStock ? "Add to Cart" : "Sold Out"}
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
