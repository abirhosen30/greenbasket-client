"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { AiAssistantDrawer } from "@/components/ai/AiAssistantDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard } from "@/components/products/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { MotionSection } from "@/components/ui/MotionSection";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { useCart } from "@/hooks/useCart";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { useCartUiStore } from "@/store/useCartUiStore";
import type { ApiResponse, Category, Product } from "@/types";

const HERO_SLIDES = [
  {
    badge: "Farm-to-Table Freshness",
    title: "Farm-Fresh Groceries, Delivered to Your Door",
    description:
      "Shop certified organic produce, artisan bakery loaves, and daily pantry staples directly from trusted neighborhood stores.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    ctaHref: "/shop",
  },
  {
    badge: "Weekly Harvest Savings",
    title: "Save Up to 25% on Seasonal Organic Produce",
    description:
      "Enjoy hand-picked fruits, leafy greens, and pasture-raised dairy at transparent everyday prices with same-day delivery.",
    image:
      "https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=1200&q=80",
    ctaHref: "/shop?onSale=true",
  },
  {
    badge: "Smart Grocery Planning",
    title: "Plan Weekly Meals in Seconds with Grocery AI",
    description:
      "Get instant recipe ingredient lists, smart in-stock substitutes, and unit guidance tailored to our live store inventory.",
    image:
      "https://images.unsplash.com/photo-1506617564039-2f3b650b7010?auto=format&fit=crop&w=1200&q=80",
    ctaHref: "/shop",
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: <Leaf className="h-5 w-5" />,
    title: "Fresh & Quality Products",
    description: "Hand-selected produce and daily essentials sourced from verified local grocers.",
  },
  {
    icon: <Tag className="h-5 w-5" />,
    title: "Affordable Prices",
    description: "Transparent store pricing with weekly special offers and zero hidden markups.",
  },
  {
    icon: <Truck className="h-5 w-5" />,
    title: "Fast Home Delivery",
    description: "Same-day doorstep delivery with live order tracking from pack to dispatch.",
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: "Secure Payment System",
    description: "Verified SSLCommerz online checkout or convenient Cash on Delivery.",
  },
];

export default function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const [slideIndex, setSlideIndex] = React.useState(0);
  const { addToCart } = useCart();
  const setAiDrawerOpen = useCartUiStore((s) => s.setAiDrawerOpen);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await apiFetch<ApiResponse<Category[]>>("/categories")).data,
  });

  const featuredQuery = useQuery({
    queryKey: ["products", "featured"],
    queryFn: async () =>
      (await apiFetch<ApiResponse<Product[]>>("/products?featured=true&limit=4")).data,
  });

  const offersQuery = useQuery({
    queryKey: ["products", "offers"],
    queryFn: async () =>
      (await apiFetch<ApiResponse<Product[]>>("/products?onSale=true&limit=2")).data,
  });

  const activeSlide = HERO_SLIDES[slideIndex];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Carousel (3 Sliders) */}
        <section className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-6 sm:p-10 lg:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={slideIndex}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-6 space-y-5">
                  <Badge variant="success">{activeSlide.badge}</Badge>
                  <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--gb-text-primary)] sm:text-5xl lg:leading-[1.12]">
                    {activeSlide.title}
                  </h1>
                  <p className="max-w-xl text-base leading-relaxed text-[var(--gb-text-secondary)]">
                    {activeSlide.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link href={activeSlide.ctaHref}>
                      <Button variant="primary" size="lg">
                        Shop Now
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/shop?onSale=true">
                      <Button variant="outline" size="lg">
                        View Weekly Deals
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#EFEFE9]">
                    <Image
                      src={activeSlide.image}
                      alt={activeSlide.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex items-center justify-between border-t border-[var(--gb-border)] pt-4">
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.badge}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIndex
                        ? "w-8 bg-[var(--gb-primary)]"
                        : "w-2 bg-[var(--gb-border-strong)]"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous slide"
                  onClick={() =>
                    setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                  }
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next slide"
                  onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Shop by Aisle (Additional Section 1) */}
        <MotionSection className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
                Shop by Aisle
              </h2>
              <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
                Explore fresh categories curated from local partner stores.
              </p>
            </div>
            <Link
              href="/shop"
              className="text-sm font-medium text-[var(--gb-primary)] hover:underline"
            >
              View all aisles &rarr;
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(categoriesQuery.data ?? []).slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="flex flex-col items-center justify-center rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] px-4 py-5 text-center transition-colors hover:border-[var(--gb-primary)] hover:bg-[var(--gb-surface-muted)]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gb-primary-tint)] text-[var(--gb-primary)]">
                  <Leaf className="h-5 w-5" />
                </span>
                <span className="mt-3 text-sm font-medium text-[var(--gb-text-primary)]">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </MotionSection>

        {/* Featured Products */}
        <MotionSection className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
                Featured Products
              </h2>
              <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
                Daily customer favorites fresh from our partner grocers.
              </p>
            </div>
            <Link
              href="/shop"
              className="text-sm font-medium text-[var(--gb-primary)] hover:underline"
            >
              Browse Shop &rarr;
            </Link>
          </div>

          {featuredQuery.isLoading ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (featuredQuery.data?.length ?? 0) === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No featured products yet"
                description="Visit the shop to explore all available groceries."
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredQuery.data!.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={(id) => addToCart({ productId: id, quantity: 1 })}
                />
              ))}
            </div>
          )}
        </MotionSection>

        {/* Special Offers */}
        <MotionSection className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
                Special Offers
              </h2>
              <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
                Active store discounts updated directly from inventory.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {(offersQuery.data ?? []).map((product) => {
              const activePrice = product.discountedPrice ?? product.regularPrice;
              const pct = Math.round(
                ((product.regularPrice - activePrice) / product.regularPrice) * 100
              );
              return (
                <div
                  key={product._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] sm:flex-row"
                >
                  <div className="relative aspect-[4/3] w-full shrink-0 sm:w-52 bg-[#F1F2EC]">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 220px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <Badge variant="warning">Save {pct}%</Badge>
                      <h3 className="mt-2 font-serif text-xl font-semibold text-[var(--gb-text-primary)]">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--gb-text-secondary)]">
                        {product.storeName} &bull; {product.unit}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="font-mono text-lg font-semibold text-[var(--gb-primary)]">
                          {formatCurrency(activePrice)}
                        </span>
                        <span className="font-mono text-sm text-[var(--gb-text-muted)] line-through">
                          {formatCurrency(product.regularPrice)}
                        </span>
                      </div>
                      <Link href={`/products/${product._id}`}>
                        <Button variant="primary" size="sm">
                          Shop Now
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </MotionSection>

        {/* Why Choose GreenBasket */}
        <MotionSection className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
              Why Choose GreenBasket?
            </h2>
            <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
              Built for busy households and local store owners alike.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--gb-primary-tint)] text-[var(--gb-primary)]">
                  {item.icon}
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-[var(--gb-text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--gb-text-secondary)]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </MotionSection>

        {/* How It Works + AI Grocery Assistant Promo (Additional Section 2) */}
        <MotionSection className="mx-auto max-w-7xl px-4 py-10 pb-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-7 sm:p-9">
              <h2 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
                How GreenBasket Works
              </h2>
              <div className="mt-6 space-y-5">
                {[
                  {
                    step: "01",
                    title: "Browse Local Partner Stores",
                    desc: "Filter by aisle, search items, and compare fresh inventory in real time.",
                  },
                  {
                    step: "02",
                    title: "Fill Your Basket & Choose Delivery",
                    desc: "Multi-store baskets are automatically organized into clear store orders.",
                  },
                  {
                    step: "03",
                    title: "Pay Securely & Track Live",
                    desc: "Checkout with SSLCommerz or Cash on Delivery and follow every status update.",
                  },
                ].map((row) => (
                  <div key={row.step} className="flex items-start gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--gb-primary-tint)] font-mono text-xs font-semibold text-[var(--gb-primary)]">
                      {row.step}
                    </span>
                    <div>
                      <h3 className="font-medium text-[var(--gb-text-primary)]">{row.title}</h3>
                      <p className="mt-0.5 text-sm text-[var(--gb-text-secondary)]">{row.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-[var(--gb-primary)] p-7 text-white sm:p-9">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium">
                  <Sparkles className="h-3.5 w-3.5" />
                  Powered by Gemini AI
                </div>
                <h2 className="mt-4 font-serif text-2xl font-semibold">
                  AI Grocery Assistant
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Not sure what to cook tonight or need a weekly grocery budget plan? Ask our AI assistant for live catalog suggestions and smart substitutes.
                </p>
              </div>
              <div className="mt-6">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setAiDrawerOpen(true)}
                  className="w-full sm:w-auto"
                >
                  <Sparkles className="h-4 w-4" />
                  Ask Grocery Assistant
                </Button>
              </div>
            </div>
          </div>
        </MotionSection>
      </main>

      <Footer />
      <AiAssistantDrawer />
    </div>
  );
}
