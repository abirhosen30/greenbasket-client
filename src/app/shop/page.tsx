"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { AiAssistantDrawer } from "@/components/ai/AiAssistantDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { useCart } from "@/hooks/useCart";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, Category, Product } from "@/types";

function ShopContent() {
  const user = useAuthStore((s) => s.user);
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "all";
  const initialOnSale = searchParams.get("onSale") === "true";

  const [q, setQ] = React.useState("");
  const [debouncedQ, setDebouncedQ] = React.useState("");
  const [category, setCategory] = React.useState(initialCat);
  const [sort, setSort] = React.useState<"featured" | "price_asc" | "price_desc" | "newest">("featured");
  const [inStockOnly, setInStockOnly] = React.useState(false);
  const [onSaleOnly, setOnSaleOnly] = React.useState(initialOnSale);
  const [maxPrice, setMaxPrice] = React.useState("");
  const [page, setPage] = React.useState(1);

  const { addToCart } = useCart();

  React.useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await apiFetch<ApiResponse<Category[]>>("/categories")).data,
  });

  const productsQuery = useQuery({
    queryKey: ["products", "shop", { debouncedQ, category, sort, inStockOnly, onSaleOnly, maxPrice, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "8");
      params.set("sort", sort);
      if (debouncedQ) params.set("q", debouncedQ);
      if (category && category !== "all") params.set("category", category);
      if (inStockOnly) params.set("inStock", "true");
      if (onSaleOnly) params.set("onSale", "true");
      if (maxPrice && Number(maxPrice) > 0) params.set("maxPrice", maxPrice);
      return apiFetch<ApiResponse<Product[]>>(`/products?${params.toString()}`);
    },
  });

  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;

  const resetFilters = () => {
    setQ("");
    setDebouncedQ("");
    setCategory("all");
    setSort("featured");
    setInStockOnly(false);
    setOnSaleOnly(false);
    setMaxPrice("");
    setPage(1);
  };

  return (
    <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
            Shop All Groceries
          </h1>
          <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
            {meta?.total !== undefined
              ? `Showing ${products.length} of ${meta.total} products`
              : "Browse fresh products from local partner stores"}
          </p>
        </div>
        {user?.role === "ADMIN" || user?.role === "MANAGER" ? (
          <Link
            href={user.role === "ADMIN" ? "/admin" : "/manager"}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] px-4 py-2 text-xs font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {user.role === "ADMIN" ? "Admin" : "Manager"} Dashboard
          </Link>
        ) : null}
      </div>

      {/* Search, Sort & Advanced Filters */}
      <div className="mt-6 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--gb-text-muted)]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search avocados, eggs, sourdough, store..."
              className="h-10 w-full rounded-full border border-[var(--gb-border)] bg-[var(--gb-canvas)] pl-10 pr-4 text-sm text-[var(--gb-text-primary)] placeholder:text-[var(--gb-text-muted)] focus:border-[var(--gb-primary)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[var(--gb-text-secondary)]" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as typeof sort);
                  setPage(1);
                }}
                aria-label="Sort products"
                className="h-10 rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] px-4 text-sm text-[var(--gb-text-primary)] focus:border-[var(--gb-primary)] focus:outline-none"
              >
                <option value="featured">Sort by: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>

            <input
              type="number"
              min="1"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ৳ price"
              aria-label="Maximum price"
              className="h-10 w-32 rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3.5 text-sm text-[var(--gb-text-primary)] placeholder:text-[var(--gb-text-muted)] focus:border-[var(--gb-primary)] focus:outline-none"
            />

            <label className="inline-flex items-center gap-2 rounded-full border border-[var(--gb-border)] px-3.5 py-2 text-xs font-medium text-[var(--gb-text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
                className="accent-[var(--gb-primary)]"
              />
              In Stock
            </label>

            <label className="inline-flex items-center gap-2 rounded-full border border-[var(--gb-border)] px-3.5 py-2 text-xs font-medium text-[var(--gb-text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={onSaleOnly}
                onChange={(e) => {
                  setOnSaleOnly(e.target.checked);
                  setPage(1);
                }}
                className="accent-[var(--gb-primary)]"
              />
              On Sale
            </label>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setPage(1);
            }}
            className={cn(
              "shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              category === "all"
                ? "bg-[var(--gb-primary)] text-white"
                : "border border-[var(--gb-border)] bg-[var(--gb-canvas)] text-[var(--gb-text-primary)] hover:border-[var(--gb-primary)]"
            )}
          >
            All Aisles
          </button>
          {(categoriesQuery.data ?? []).map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => {
                setCategory(cat.slug);
                setPage(1);
              }}
              className={cn(
                "shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                category === cat.slug
                  ? "bg-[var(--gb-primary)] text-white"
                  : "border border-[var(--gb-border)] bg-[var(--gb-canvas)] text-[var(--gb-text-primary)] hover:border-[var(--gb-primary)]"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {productsQuery.isLoading ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No matching groceries found"
            description="Try adjusting your search keywords, category aisle, or price filters."
            action={
              <Button variant="primary" onClick={resetFilters}>
                Clear Filters
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                actionVariant="details"
                onAddToCart={(id) => addToCart({ productId: id, quantity: 1 })}
              />
            ))}
          </div>

          <div className="mt-10">
            <Pagination
              page={meta?.page ?? 1}
              totalPages={meta?.totalPages ?? 1}
              onPageChange={(next) => setPage(next)}
            />
          </div>
        </>
      )}
    </main>
  );
}

export default function ShopPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <React.Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        }
      >
        <ShopContent />
      </React.Suspense>
      <Footer />
      <AiAssistantDrawer />
    </div>
  );
}
