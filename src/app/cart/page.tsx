"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CreditCard, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { useCart } from "@/hooks/useCart";
import { apiFetch } from "@/lib/api";
import { cn, formatCurrency } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, Order, PaymentMethod } from "@/types";

const deliverySchema = z.object({
  customerName: z.string().trim().min(2, "Customer name is required"),
  contactNumber: z.string().trim().min(6, "Valid contact number is required"),
  deliveryAddress: z.string().trim().min(8, "Detailed delivery address is required"),
});

type DeliveryValues = z.infer<typeof deliverySchema>;

export default function CartAndCheckoutPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const { cart, isLoading, updateQuantity, removeItem, refetchCart } = useCart();

  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("COD");
  const [submitting, setSubmitting] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<DeliveryValues>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      customerName: "",
      contactNumber: "",
      deliveryAddress: "",
    },
  });

  React.useEffect(() => {
    if (user) {
      setValue("customerName", user.name || "");
      if (user.phone) setValue("contactNumber", user.phone);
      if (user.address) setValue("deliveryAddress", user.address);
    }
  }, [user, setValue]);

  const uniqueStores = new Set(cart.items.map((i) => i.storeId)).size;
  const estimatedDelivery =
    cart.items.length === 0 ? 0 : cart.summary.totalPrice >= 35 ? 0 : 2.5 * Math.max(uniqueStores, 1);
  const estimatedPayable = cart.summary.totalPrice + estimatedDelivery;

  const onCheckout = async (values: DeliveryValues) => {
    if (!user) {
      router.push("/login?redirect=/cart");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<
        ApiResponse<{
          groupId: string;
          tranId: string;
          totalAmount: number;
          paymentMethod: PaymentMethod;
          orders: Order[];
        }>
      >("/orders/checkout", {
        method: "POST",
        body: { ...values, paymentMethod },
      });

      if (paymentMethod === "SSLCOMMERZ") {
        const payRes = await apiFetch<ApiResponse<{ gatewayPageUrl: string }>>(
          "/payments/init",
          {
            method: "POST",
            body: { tranId: res.data.tranId },
          }
        );
        window.location.assign(payRes.data.gatewayPageUrl);
        return;
      }

      await refetchCart();
      toast.success("Order placed with Cash on Delivery!");
      router.push(`/payment/success?tranId=${encodeURIComponent(res.data.tranId)}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
              My Cart &amp; Checkout
            </h1>
            <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
              Review your items, enter delivery details, and choose your payment method.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {user?.role === "ADMIN" || user?.role === "MANAGER" ? (
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/manager"}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to {user.role === "ADMIN" ? "Admin" : "Manager"} Dashboard
              </Link>
            ) : null}
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--gb-primary)] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Continue Shopping
            </Link>
          </div>
        </div>

        {!isHydrated ? (
          <div className="mt-10 text-sm text-[var(--gb-text-secondary)]">Loading basket...</div>
        ) : !user ? (
          <div className="mt-10">
            <EmptyState
              title="Sign in to view your basket"
              description="Your grocery basket is saved securely to your GreenBasket account."
              icon={<ShoppingBag className="h-6 w-6" />}
              action={
                <Link href="/login?redirect=/cart">
                  <Button variant="primary">Sign In to Continue</Button>
                </Link>
              }
            />
          </div>
        ) : isLoading ? (
          <div className="mt-10 text-sm text-[var(--gb-text-secondary)]">Loading your items...</div>
        ) : cart.items.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="Your shopping cart is empty"
              description="Explore fresh produce, dairy, bakery, and pantry essentials in our shop."
              icon={<ShoppingBag className="h-6 w-6" />}
              action={
                <Link href="/shop">
                  <Button variant="primary">Browse Groceries</Button>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Basket Items */}
            <section className="lg:col-span-7 space-y-3">
              <h2 className="font-serif text-xl font-semibold text-[var(--gb-text-primary)]">
                Your Basket ({cart.summary.totalQuantity} items)
              </h2>

              {cart.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-4 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F1F2EC]">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-serif text-base font-semibold text-[var(--gb-text-primary)] hover:text-[var(--gb-primary)] line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[var(--gb-text-secondary)]">
                      {item.storeName} &bull; {item.unit}
                    </p>
                    <p className="mt-1 font-mono text-xs text-[var(--gb-text-muted)] tabular-nums">
                      {formatCurrency(item.unitPrice)} each
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center rounded-full border border-[var(--gb-border)] bg-[var(--gb-canvas)] p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity({
                              productId: item.productId,
                              quantity: item.quantity - 1,
                            })
                          }
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[var(--gb-surface)] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity({
                              productId: item.productId,
                              quantity: item.quantity + 1,
                            })
                          }
                          disabled={item.quantity >= item.stockQty}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[var(--gb-surface)] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-full p-1.5 text-[var(--gb-text-muted)] hover:bg-[var(--gb-danger-bg)] hover:text-[var(--gb-danger-text)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[var(--gb-text-primary)] tabular-nums">
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </div>
                </div>
              ))}
            </section>

            {/* Right: Delivery & Checkout */}
            <section className="lg:col-span-5">
              <form
                onSubmit={handleSubmit(onCheckout)}
                className="rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-6 space-y-5"
              >
                <h2 className="font-serif text-xl font-semibold text-[var(--gb-text-primary)]">
                  Delivery &amp; Checkout
                </h2>

                <div className="space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--gb-text-primary)]">
                      Customer Name
                    </label>
                    <Input
                      placeholder="Full recipient name"
                      error={errors.customerName?.message}
                      {...register("customerName")}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--gb-text-primary)]">
                      Contact Number
                    </label>
                    <Input
                      placeholder="+880 1XXX-XXXXXX"
                      error={errors.contactNumber?.message}
                      {...register("contactNumber")}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--gb-text-primary)]">
                      Delivery Address
                    </label>
                    <Input
                      placeholder="House, Road, Area, City"
                      error={errors.deliveryAddress?.message}
                      {...register("deliveryAddress")}
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--gb-text-primary)]">
                    Payment Method
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("COD")}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition-colors cursor-pointer",
                        paymentMethod === "COD"
                          ? "border-[var(--gb-primary)] bg-[var(--gb-primary-tint)] text-[var(--gb-primary)]"
                          : "border-[var(--gb-border)] bg-[var(--gb-canvas)] text-[var(--gb-text-primary)]"
                      )}
                    >
                      <Truck className="h-4 w-4 shrink-0" />
                      Cash on Delivery
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("SSLCOMMERZ")}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition-colors cursor-pointer",
                        paymentMethod === "SSLCOMMERZ"
                          ? "border-[var(--gb-primary)] bg-[var(--gb-primary-tint)] text-[var(--gb-primary)]"
                          : "border-[var(--gb-border)] bg-[var(--gb-canvas)] text-[var(--gb-text-primary)]"
                      )}
                    >
                      <CreditCard className="h-4 w-4 shrink-0" />
                      SSLCommerz Online
                    </button>
                  </div>
                </div>

                {/* Totals Summary */}
                <div className="space-y-2 border-t border-[var(--gb-border)] pt-4 text-sm tabular-nums">
                  <div className="flex justify-between text-[var(--gb-text-secondary)]">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatCurrency(cart.summary.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--gb-success-text)]">
                    <span>Discounts</span>
                    <span className="font-mono">-{formatCurrency(cart.summary.discount)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--gb-text-secondary)]">
                    <span>Estimated Delivery</span>
                    <span className="font-mono">
                      {estimatedDelivery === 0 ? "Free" : formatCurrency(estimatedDelivery)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[var(--gb-border)] pt-2.5 text-base font-semibold text-[var(--gb-text-primary)]">
                    <span>Total Payable</span>
                    <span className="font-mono">{formatCurrency(estimatedPayable)}</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={submitting}
                  className="w-full"
                >
                  {paymentMethod === "SSLCOMMERZ"
                    ? `Pay ${formatCurrency(estimatedPayable)} with SSLCommerz`
                    : `Place COD Order — ${formatCurrency(estimatedPayable)}`}
                </Button>
              </form>
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
