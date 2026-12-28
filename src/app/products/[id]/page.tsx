"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Minus, Plus, ShoppingCart, Star, Store as StoreIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";
import { AiAssistantDrawer } from "@/components/ai/AiAssistantDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard } from "@/components/products/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCart } from "@/hooks/useCart";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, Product } from "@/types";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const { addToCart, isAdding } = useCart();

  const [qty, setQty] = React.useState(1);

  // Assignment-10: Unauthenticated users accessing Product Details redirect to Login, then return
  React.useEffect(() => {
    if (!isHydrated) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
    }
  }, [isHydrated, user, id, router]);

  const productQuery = useQuery({
    queryKey: ["product", id],
    queryFn: async () => (await apiFetch<ApiResponse<Product>>(`/products/${id}`)).data,
    enabled: Boolean(user && id),
  });

  const relatedQuery = useQuery({
    queryKey: ["products", "related", productQuery.data?.categoryId],
    queryFn: async () =>
      (
        await apiFetch<ApiResponse<Product[]>>(
          `/products?category=${productQuery.data!.categoryId}&limit=4`
        )
      ).data.filter((p) => p._id !== id),
    enabled: Boolean(productQuery.data?.categoryId),
  });

  if (!isHydrated || !user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-sm text-[var(--gb-text-secondary)]">
          Checking session...
        </div>
        <Footer />
      </div>
    );
  }

  const product = productQuery.data;
  const hasDiscount =
    product &&
    typeof product.discountedPrice === "number" &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.regularPrice;
  const activePrice = product
    ? hasDiscount
      ? product.discountedPrice!
      : product.regularPrice
    : 0;
  const discountPct =
    product && hasDiscount
      ? Math.round(((product.regularPrice - activePrice) / product.regularPrice) * 100)
      : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--gb-text-secondary)] hover:text-[var(--gb-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>
          {user.role === "ADMIN" || user.role === "MANAGER" ? (
            <Link
              href={user.role === "ADMIN" ? "/admin" : "/manager"}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {user.role === "ADMIN" ? "Admin" : "Manager"} Dashboard
            </Link>
          ) : null}
        </div>

        {productQuery.isLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Skeleton className="lg:col-span-6 aspect-square rounded-3xl" />
            <div className="lg:col-span-6 space-y-4">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        ) : !product ? (
          <div className="mt-8">
            <EmptyState
              title="Product not found"
              description="This grocery item may have been removed or is currently unavailable."
              action={
                <Link href="/shop">
                  <Button variant="primary">Return to Shop</Button>
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)]">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  {hasDiscount ? (
                    <Badge variant="warning" className="absolute left-4 top-4 text-xs px-3 py-1">
                      {discountPct}% OFF
                    </Badge>
                  ) : null}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={product.stockQty > 0 ? "success" : "danger"}>
                    {product.stockQty > 0
                      ? `In Stock (${product.stockQty} available)`
                      : "Out of Stock"}
                  </Badge>
                  <Badge variant="neutral">{product.categoryName}</Badge>
                </div>

                <div>
                  <h1 className="font-serif text-3xl font-semibold text-[var(--gb-text-primary)] sm:text-4xl">
                    {product.name}
                  </h1>
                  <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
                    Unit: {product.unit}
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4 flex items-baseline gap-3 tabular-nums">
                  <span className="font-mono text-3xl font-semibold text-[var(--gb-primary)]">
                    {formatCurrency(activePrice)}
                  </span>
                  {hasDiscount ? (
                    <span className="font-mono text-base text-[var(--gb-text-muted)] line-through">
                      {formatCurrency(product.regularPrice)}
                    </span>
                  ) : null}
                </div>

                <p className="text-sm leading-relaxed text-[var(--gb-text-secondary)]">
                  {product.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <div className="inline-flex items-center rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] p-1">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={qty <= 1}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--gb-surface-muted)] disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(product.stockQty, q + 1))}
                      disabled={qty >= product.stockQty}
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--gb-surface-muted)] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    disabled={product.stockQty <= 0}
                    isLoading={isAdding}
                    onClick={() => addToCart({ productId: product._id, quantity: qty })}
                    className="flex-1 sm:flex-initial"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart &mdash; {formatCurrency(activePrice * qty)}
                  </Button>
                </div>

                <div className="rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gb-primary-tint)] text-[var(--gb-primary)]">
                      <StoreIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--gb-text-primary)]">
                        {product.storeName}
                      </p>
                      <p className="text-xs text-[var(--gb-text-secondary)]">
                        Verified GreenBasket Partner Store
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium text-[var(--gb-text-primary)]">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>{product.store?.rating?.toFixed(1) ?? "4.8"}</span>
                  </div>
                </div>
              </div>
            </div>

            {(relatedQuery.data?.length ?? 0) > 0 ? (
              <section className="mt-14">
                <h2 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
                  Pairs Well With
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {relatedQuery.data!.map((item) => (
                    <ProductCard
                      key={item._id}
                      product={item}
                      onAddToCart={(pid) => addToCart({ productId: pid, quantity: 1 })}
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </main>

      <Footer />
      <AiAssistantDrawer />
    </div>
  );
}
