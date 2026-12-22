"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  LayoutDashboard,
  User as UserIcon,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell, PortalNavItem } from "@/components/layout/DashboardShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { ApiResponse } from "@/types";

export const ADMIN_NAV: PortalNavItem[] = [
  { href: "/admin", label: "Platform Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/admin/managers", label: "Store Managers", icon: <Users className="h-4 w-4" /> },
  { href: "/admin/transactions", label: "Transactions", icon: <CreditCard className="h-4 w-4" /> },
  { href: "/admin/profile", label: "Profile", icon: <UserIcon className="h-4 w-4" /> },
];

interface AdminAnalytics {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  storeLeaderboard: Array<{ storeName: string; gmv: number; orderCount: number }>;
  revenueSeries: Array<{ date: string; revenue: number }>;
}

export default function AdminOverviewPage() {
  const analyticsQuery = useQuery({
    queryKey: ["analytics", "admin"],
    queryFn: async () =>
      (await apiFetch<ApiResponse<AdminAnalytics>>("/analytics/admin")).data,
  });

  const stats = analyticsQuery.data;
  const maxGmv = Math.max(...(stats?.storeLeaderboard.map((s) => s.gmv) ?? [1]), 1);

  return (
    <DashboardShell
      allowedRoles={["ADMIN"]}
      roleLabel="Platform Admin"
      navItems={ADMIN_NAV}
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
            Platform Operations
          </h1>
          <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
            Real-time marketplace metrics aggregated across all stores and payments.
          </p>
        </div>

        {analyticsQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : analyticsQuery.isError ? (
          <ErrorState
            title="Failed to load platform analytics"
            message={
              analyticsQuery.error instanceof Error
                ? analyticsQuery.error.message
                : "Could not fetch platform overview metrics."
            }
            onRetry={() => void analyticsQuery.refetch()}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Total Customers", value: stats?.totalCustomers ?? 0 },
                { label: "Total Store Managers", value: stats?.totalStoreManagers ?? 0 },
                { label: "Total Stores", value: stats?.totalStores ?? 0 },
                { label: "Total Products", value: stats?.totalProducts ?? 0 },
                { label: "Total Orders", value: stats?.totalOrders ?? 0 },
                { label: "Pending Orders", value: stats?.pendingOrders ?? 0 },
                { label: "Delivered Orders", value: stats?.deliveredOrders ?? 0 },
                { label: "Total Revenue (Paid)", value: formatCurrency(stats?.totalRevenue ?? 0) },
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

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-5">
                <h2 className="font-serif text-xl font-semibold text-[var(--gb-text-primary)]">
                  Verified Payment Revenue
                </h2>
                <div className="mt-4 h-72 w-full">
                  {(stats?.revenueSeries?.length ?? 0) === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-[var(--gb-text-secondary)]">
                      Revenue series will appear once paid transactions are recorded.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats!.revenueSeries}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DE" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#0B3B24"
                          fill="#E6F2EA"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-5">
                <h2 className="font-serif text-xl font-semibold text-[var(--gb-text-primary)]">
                  Top Stores by GMV
                </h2>
                <div className="mt-4 space-y-4">
                  {(stats?.storeLeaderboard.length ?? 0) === 0 ? (
                    <p className="text-sm text-[var(--gb-text-secondary)]">No store order volume yet.</p>
                  ) : (
                    stats!.storeLeaderboard.map((store) => (
                      <div key={store.storeName} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span>{store.storeName}</span>
                          <span className="font-mono tabular-nums">
                            {formatCurrency(store.gmv)} ({store.orderCount} orders)
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--gb-canvas)]">
                          <div
                            className="h-full rounded-full bg-[var(--gb-primary)]"
                            style={{ width: `${Math.round((store.gmv / maxGmv) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
