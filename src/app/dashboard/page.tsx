"use client";

import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, Package, ShoppingBag, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { DashboardShell, PortalNavItem } from "@/components/layout/DashboardShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatPaymentStatus } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, Order } from "@/types";

export const CUSTOMER_NAV: PortalNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/orders", label: "My Orders", icon: <Package className="h-4 w-4" /> },
  { href: "/cart", label: "My Cart", icon: <ShoppingBag className="h-4 w-4" /> },
  { href: "/profile", label: "Profile", icon: <UserIcon className="h-4 w-4" /> },
];

interface CustomerAnalytics {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  recentOrders: Order[];
}

export default function CustomerDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const overviewQuery = useQuery({
    queryKey: ["analytics", "customer"],
    queryFn: async () =>
      (await apiFetch<ApiResponse<CustomerAnalytics>>("/analytics/customer")).data,
  });

  const stats = overviewQuery.data;

  return (
    <DashboardShell
      allowedRoles={["CUSTOMER", "MANAGER", "ADMIN"]}
      roleLabel="Customer Portal"
      navItems={CUSTOMER_NAV}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
              Track your grocery orders and manage deliveries.
            </p>
          </div>
          <Link href="/shop">
            <Button variant="primary">Start New Order</Button>
          </Link>
        </div>

        {/* KPI Grid & Recent Orders */}
        {overviewQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : overviewQuery.isError ? (
          <ErrorState
            title="Failed to load dashboard overview"
            message={
              overviewQuery.error instanceof Error
                ? overviewQuery.error.message
                : "Could not fetch your order statistics."
            }
            onRetry={() => void overviewQuery.refetch()}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Total Orders", value: stats?.totalOrders ?? 0 },
                { label: "Pending Orders", value: stats?.pendingOrders ?? 0 },
                { label: "Completed Orders", value: stats?.completedOrders ?? 0 },
                { label: "Cancelled Orders", value: stats?.cancelledOrders ?? 0 },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-5"
                >
                  <p className="text-xs font-medium text-[var(--gb-text-secondary)]">{kpi.label}</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-[var(--gb-text-primary)] tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Recent Orders */}
            <div className="rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-[var(--gb-text-primary)]">
                  Recent Orders
                </h2>
                <Link href="/orders" className="text-xs font-medium text-[var(--gb-primary)] hover:underline">
                  View all orders &rarr;
                </Link>
              </div>

              {(stats?.recentOrders.length ?? 0) === 0 ? (
                <div className="mt-5">
                  <EmptyState
                    title="No orders placed yet"
                    description="Once you place an order, you can track its status here."
                    action={
                      <Link href="/shop">
                        <Button variant="primary" size="sm">
                          Shop Now
                        </Button>
                      </Link>
                    }
                  />
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--gb-border)] text-xs text-[var(--gb-text-secondary)]">
                        <th className="py-2.5 pr-4">Order #</th>
                        <th className="py-2.5 pr-4">Store</th>
                        <th className="py-2.5 pr-4">Date</th>
                        <th className="py-2.5 pr-4">Total</th>
                        <th className="py-2.5 pr-4">Payment</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--gb-border)]">
                      {stats!.recentOrders.map((ord) => (
                        <tr key={ord._id}>
                          <td className="py-3 pr-4 font-mono text-xs font-semibold">
                            {ord.orderNumber}
                          </td>
                          <td className="py-3 pr-4">{ord.storeName}</td>
                          <td className="py-3 pr-4 text-xs text-[var(--gb-text-secondary)]">
                            {new Date(ord.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 pr-4 font-mono tabular-nums">
                            {formatCurrency(ord.totalAmount)}
                          </td>
                          <td className="py-3 pr-4">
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
                          <td className="py-3">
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
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
