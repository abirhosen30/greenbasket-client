"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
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
  const params = useSearchParams();
  const tranId = params.get("tranId") || "";

  const verifyQuery = useQuery({
    queryKey: ["payment-verify", tranId],
    queryFn: async () =>
      (await apiFetch<ApiResponse<VerifiedPayment>>(`/payments/verify/${encodeURIComponent(tranId)}`))
        .data,
    enabled: Boolean(tranId),
  });

  const data = verifyQuery.data;

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gb-success-bg)] text-[var(--gb-success-text)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
          Order Confirmed!
        </h1>
        <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
          Thank you for shopping with GreenBasket. Your order details are verified below.
        </p>

        {tranId ? (
          <p className="mt-3 font-mono text-xs text-[var(--gb-text-muted)]">
            Transaction Ref: {tranId}
          </p>
        ) : null}

        {data ? (
          <div className="mt-6 space-y-3 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-canvas)] p-4 text-left">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--gb-text-secondary)]">Payment Status</span>
              <Badge variant={data.status === "PAID" ? "success" : "warning"}>
                {data.status} ({data.gateway})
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
                  <span className="text-[var(--gb-text-secondary)]">{ord.storeName}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/orders">
            <Button variant="primary">View My Orders</Button>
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
