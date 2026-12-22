"use client";

import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { ADMIN_NAV } from "@/app/admin/page";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { apiFetch } from "@/lib/api";
import { cn, formatCurrency, formatPaymentStatus } from "@/lib/utils";
import type { AdminTransactionRow, ApiResponse } from "@/types";

const STATUS_FILTERS = ["ALL", "PAID", "UNPAID", "INITIATED", "FAILED", "CANCELLED"] as const;

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");

  const txQuery = useQuery({
    queryKey: ["admin", "transactions", statusFilter],
    queryFn: async () =>
      (
        await apiFetch<ApiResponse<AdminTransactionRow[]>>(
          `/admin/transactions?status=${statusFilter}`
        )
      ).data,
  });

  const transactions = txQuery.data ?? [];

  return (
    <DashboardShell
      allowedRoles={["ADMIN"]}
      roleLabel="Platform Admin"
      navItems={ADMIN_NAV}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
              Manage Transactions
            </h1>
            <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
              Monitor persisted customer payments and filter by payment status.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                statusFilter === st
                  ? "bg-[var(--gb-primary)] text-white"
                  : "border border-[var(--gb-border)] bg-[var(--gb-surface)] text-[var(--gb-text-primary)]"
              )}
            >
              {st}
            </button>
          ))}
        </div>

        {txQuery.isLoading ? (
          <div className="text-sm text-[var(--gb-text-secondary)]">Loading transactions...</div>
        ) : txQuery.isError ? (
          <ErrorState
            title="Failed to load transactions"
            message={
              txQuery.error instanceof Error
                ? txQuery.error.message
                : "Could not fetch payment transactions."
            }
            onRetry={() => void txQuery.refetch()}
          />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No payment transactions found"
            description="No persisted transactions match the selected payment status filter."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--gb-border)] text-xs text-[var(--gb-text-secondary)]">
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Gateway</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gb-border)]">
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{tx.tranId}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {tx.orderNumbers.join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{tx.customerName}</p>
                      <p className="text-xs text-[var(--gb-text-muted)]">{tx.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{tx.gateway}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          tx.paymentStatus === "PAID"
                            ? "success"
                            : tx.paymentStatus === "FAILED" || tx.paymentStatus === "CANCELLED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {formatPaymentStatus(tx.paymentStatus)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
