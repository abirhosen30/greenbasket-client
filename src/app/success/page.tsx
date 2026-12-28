"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatPaymentStatus } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse } from "@/types";

interface VerifiedPayment {
  tranId: string;
  status: string;
  amount: number;
  gateway: string;
  orders: Array<{
    _id: string;
    orderNumber: string;
    storeName: string;
    totalAmount: number;
    paymentStatus: string;
    orderStatus: string;
  }>;
}

function SuccessContent() {
  const user = useAuthStore((s) => s.user);
  const params = useSearchParams();
  const tranId = params.get("tranId") || "";
  const queryClient = useQueryClient();

  const verifyQuery = useQuery({
    queryKey: ["payment-verify", tranId],
    queryFn: async () =>
      (
        await apiFetch<ApiResponse<VerifiedPayment>>(
          `/payments/verify/${encodeURIComponent(tranId)}`
        )
      ).data,
    enabled: Boolean(tranId),
    retry: 1,
  });

  const data = verifyQuery.data;

  React.useEffect(() => {
    if (data) {
      queryClient.invalidateQueries({ queryKey: ["orders", "my"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "customer"] });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    }
  }, [data, queryClient]);

  const isConfirmedPaid =
    data && (data.status === "PAID" || (data.gateway === "COD" && data.status === "UNPAID"));

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-8 text-center">
        {!tranId ? (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gb-warning-bg)] text-[var(--gb-warning-text)]">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
              Missing Transaction Reference
            </h1>
            <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
              We could not find a transaction ID to verify. Please check your order history.
            </p>
          </>
        ) : verifyQuery.isLoading ? (
          <div className="py-8 space-y-3">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[var(--gb-primary)]" />
            <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
              Verifying Payment...
            </h1>
            <p className="text-sm text-[var(--gb-text-secondary)]">
              Confirming transaction status with the server.
            </p>
          </div>
        ) : verifyQuery.isError ? (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gb-danger-bg)] text-[var(--gb-danger-text)]">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
              Unable to Verify Payment
            </h1>
            <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
              {verifyQuery.error instanceof Error
                ? verifyQuery.error.message
                : "Please sign in and check your order history to confirm payment status."}
            </p>
          </>
        ) : (
          <>
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                isConfirmedPaid
                  ? "bg-[var(--gb-success-bg)] text-[var(--gb-success-text)]"
                  : "bg-[var(--gb-warning-bg)] text-[var(--gb-warning-text)]"
              }`}
            >
              {isConfirmedPaid ? (
                <CheckCircle2 className="h-8 w-8" />
              ) : (
                <AlertTriangle className="h-8 w-8" />
              )}
            </div>
            <h1 className="mt-4 font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
              {data?.status === "PAID"
                ? "Payment Successful!"
                : data?.gateway === "COD"
                  ? "Order Confirmed!"
                  : "Payment Verification Pending"}
            </h1>
            <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
              Your verified order and payment details are shown below.
            </p>

            <p className="mt-3 font-mono text-xs text-[var(--gb-text-muted)]">
              Transaction Ref: {tranId}
            </p>

            {data ? (
              <div className="mt-6 space-y-3 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-canvas)] p-4 text-left">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--gb-text-secondary)]">Payment Status</span>
                  <Badge
                    variant={
                      data.status === "PAID"
                        ? "success"
                        : data.status === "FAILED" || data.status === "CANCELLED"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {formatPaymentStatus(data.status)} ({data.gateway})
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm tabular-nums">
                  <span className="text-[var(--gb-text-secondary)]">Total Amount</span>
                  <span className="font-mono font-semibold">{formatCurrency(data.amount)}</span>
                </div>
                <div className="border-t border-[var(--gb-border)] pt-2 space-y-1.5">
                  {data.orders.map((ord) => (
                    <div key={ord._id} className="flex items-center justify-between text-xs">
                      <span className="font-mono font-medium">{ord.orderNumber}</span>
                      <span className="text-[var(--gb-text-secondary)]">
                        {ord.storeName} &bull; {formatPaymentStatus(ord.paymentStatus)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {user?.role === "ADMIN" || user?.role === "MANAGER" ? (
            <Link href={user.role === "ADMIN" ? "/admin" : "/manager"}>
              <Button variant="primary">
                Back to {user.role === "ADMIN" ? "Admin" : "Manager"} Dashboard
              </Button>
            </Link>
          ) : null}
          <Link href="/orders">
            <Button variant={user?.role === "ADMIN" || user?.role === "MANAGER" ? "outline" : "primary"}>
              View My Orders
            </Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <React.Suspense fallback={<div className="flex-1" />}>
        <SuccessContent />
      </React.Suspense>
      <Footer />
    </div>
  );
}
