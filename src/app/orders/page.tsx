"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { ADMIN_NAV } from "@/app/admin/page";
import { CUSTOMER_NAV } from "@/app/dashboard/page";
import { MANAGER_NAV } from "@/app/manager/page";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmDialog } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatPaymentStatus } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, Order } from "@/types";

export default function CustomerOrdersPage() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [cancelTarget, setCancelTarget] = React.useState<Order | null>(null);

  const navItems =
    user?.role === "ADMIN"
      ? ADMIN_NAV
      : user?.role === "MANAGER"
        ? MANAGER_NAV
        : CUSTOMER_NAV;
  const roleLabel =
    user?.role === "ADMIN"
      ? "Platform Admin"
      : user?.role === "MANAGER"
        ? "Store Manager"
        : "Customer Portal";

  const ordersQuery = useQuery({
    queryKey: ["orders", "my"],
    queryFn: async () => (await apiFetch<ApiResponse<Order[]>>("/orders/my")).data,
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) =>
      apiFetch<ApiResponse<Order>>(`/orders/${orderId}/cancel`, { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders", "my"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "customer"] });
      toast.success("Order cancelled");
      setCancelTarget(null);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not cancel order"),
  });

  const handleRetryPayment = async (tranId: string) => {
    try {
      const res = await apiFetch<ApiResponse<{ gatewayPageUrl: string }>>("/payments/init", {
        method: "POST",
        body: { tranId },
      });
      window.location.assign(res.data.gatewayPageUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not initialize payment");
    }
  };

  const orders = ordersQuery.data ?? [];

  return (
    <DashboardShell
      allowedRoles={["CUSTOMER", "MANAGER", "ADMIN"]}
      roleLabel={roleLabel}
      navItems={navItems}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
              View order history, payment status, and live fulfillment progress.
            </p>
          </div>
          {user?.role === "ADMIN" || user?.role === "MANAGER" ? (
            <Link href={user.role === "ADMIN" ? "/admin" : "/manager"}>
              <Button variant="outline" size="sm">
                Back to {user.role === "ADMIN" ? "Admin" : "Manager"} Dashboard
              </Button>
            </Link>
          ) : null}
        </div>

        {ordersQuery.isLoading ? (
          <div className="text-sm text-[var(--gb-text-secondary)]">Loading your orders...</div>
        ) : ordersQuery.isError ? (
          <ErrorState
            title="Failed to load your orders"
            message={
              ordersQuery.error instanceof Error
                ? ordersQuery.error.message
                : "Could not fetch your order history."
            }
            onRetry={() => void ordersQuery.refetch()}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders have been placed"
            description="Your completed and active orders will appear here."
            action={
              <Link href="/shop">
                <Button variant="primary">Browse Groceries</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => {
              const canCancel = ["PENDING", "CONFIRMED"].includes(ord.orderStatus);
              return (
                <div
                  key={ord._id}
                  className="rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--gb-border)] pb-3">
                    <div>
                      <p className="font-mono text-sm font-semibold text-[var(--gb-text-primary)]">
                        {ord.orderNumber} &bull; {ord.storeName}
                      </p>
                      <p className="text-xs text-[var(--gb-text-secondary)]">
                        Placed on {new Date(ord.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          ord.paymentStatus === "PAID"
                            ? "success"
                            : ord.paymentStatus === "FAILED" || ord.paymentStatus === "CANCELLED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {ord.paymentMethod}: {formatPaymentStatus(ord.paymentStatus)}
                      </Badge>
                      <Badge
                        variant={
                          ord.orderStatus === "DELIVERED"
                            ? "success"
                            : ord.orderStatus === "CANCELLED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {ord.orderStatus.replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    {ord.items.map((item) => (
                      <div key={item.productId} className="flex justify-between">
                        <span className="text-[var(--gb-text-secondary)]">
                          {item.name} &times; {item.quantity} ({item.unit})
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatCurrency(item.lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--gb-border)] pt-3">
                    <div className="text-sm font-semibold tabular-nums">
                      Total: <span className="font-mono">{formatCurrency(ord.totalAmount)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {ord.paymentMethod === "SSLCOMMERZ" &&
                      ord.paymentStatus === "UNPAID" &&
                      ord.orderStatus !== "CANCELLED" &&
                      ord.transactionId ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleRetryPayment(ord.transactionId!)}
                        >
                          Pay Now
                        </Button>
                      ) : null}
                      {canCancel ? (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setCancelTarget(ord)}
                        >
                          Cancel Order
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelMutation.mutate(cancelTarget._id)}
        isLoading={cancelMutation.isPending}
        title="Cancel this order?"
        description={`Are you sure you want to cancel order ${cancelTarget?.orderNumber}?`}
        confirmLabel="Yes, Cancel Order"
      />
    </DashboardShell>
  );
}
