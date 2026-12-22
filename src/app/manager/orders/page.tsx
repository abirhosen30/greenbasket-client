"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MANAGER_NAV } from "@/app/manager/page";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatPaymentStatus } from "@/lib/utils";
import type { ApiResponse, Order, OrderStatus } from "@/types";

const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirm" },
  { value: "PROCESSING", label: "Processing" },
  { value: "READY_FOR_DELIVERY", label: "Ready for Delivery" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancel" },
];

export default function ManagerOrdersPage() {
  const queryClient = useQueryClient();

  const ordersQuery = useQuery({
    queryKey: ["manager", "orders"],
    queryFn: async () =>
      (await apiFetch<ApiResponse<Order[]>>("/orders/manager/mine")).data,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ orderId, orderStatus }: { orderId: string; orderStatus: OrderStatus }) =>
      apiFetch(`/orders/manager/${orderId}/status`, {
        method: "PATCH",
        body: { orderStatus },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "manager"] });
      toast.success("Order status updated");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Status update failed"),
  });

  const orders = ordersQuery.data ?? [];

  return (
    <DashboardShell
      allowedRoles={["MANAGER"]}
      roleLabel="Store Manager"
      navItems={MANAGER_NAV}
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
            Manage Incoming Orders
          </h1>
          <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
            Confirm, pack, and dispatch orders belonging to your store.
          </p>
        </div>

        {ordersQuery.isLoading ? (
          <div className="text-sm text-[var(--gb-text-secondary)]">Loading store orders...</div>
        ) : ordersQuery.isError ? (
          <ErrorState
            title="Failed to load store orders"
            message={
              ordersQuery.error instanceof Error
                ? ordersQuery.error.message
                : "Could not fetch incoming store orders."
            }
            onRetry={() => void ordersQuery.refetch()}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No incoming orders yet"
            description="Orders placed by customers for your store will appear here."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--gb-border)] text-xs text-[var(--gb-text-secondary)]">
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gb-border)]">
                {orders.map((ord) => (
                  <tr key={ord._id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {ord.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{ord.deliveryInfo.customerName}</p>
                      <p className="text-xs text-[var(--gb-text-muted)]">
                        {ord.deliveryInfo.contactNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--gb-text-secondary)]">
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatCurrency(ord.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          ord.paymentStatus === "PAID"
                            ? "success"
                            : ord.paymentStatus === "FAILED" || ord.paymentStatus === "CANCELLED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {formatPaymentStatus(ord.paymentStatus)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.orderStatus}
                        disabled={
                          ord.orderStatus === "DELIVERED" || ord.orderStatus === "CANCELLED"
                        }
                        onChange={(e) =>
                          statusMutation.mutate({
                            orderId: ord._id,
                            orderStatus: e.target.value as OrderStatus,
                          })
                        }
                        aria-label={`Order status for ${ord.orderNumber}`}
                        className="h-9 rounded-full border border-[var(--gb-border)] bg-[var(--gb-canvas)] px-3 text-xs font-medium disabled:opacity-60"
                      >
                        {ORDER_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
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
