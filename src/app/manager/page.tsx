"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ClipboardList,
  LayoutDashboard,
  PlusCircle,
  Store,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell, PortalNavItem } from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse } from "@/types";

export const MANAGER_NAV: PortalNavItem[] = [
  { href: "/manager", label: "Store Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/manager/store", label: "My Store", icon: <Store className="h-4 w-4" /> },
  { href: "/manager/products/new", label: "Add Products", icon: <PlusCircle className="h-4 w-4" /> },
  { href: "/manager/orders", label: "Manage Orders", icon: <ClipboardList className="h-4 w-4" /> },
  { href: "/manager/profile", label: "Profile", icon: <UserIcon className="h-4 w-4" /> },
];

interface ManagerAnalytics {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
  salesSeries: Array<{ date: string; sales: number; orders: number }>;
}

export default function ManagerOverviewPage() {
  const user = useAuthStore((s) => s.user);
  const analyticsQuery = useQuery({
    queryKey: ["analytics", "manager"],
    queryFn: async () =>
      (await apiFetch<ApiResponse<ManagerAnalytics>>("/analytics/manager")).data,
  });

  const stats = analyticsQuery.data;

  return (
    <DashboardShell
      allowedRoles={["MANAGER"]}
      roleLabel="Store Manager"
      navItems={MANAGER_NAV}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
              {user?.storeName || "Store Overview"}
            </h1>
            <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
              Live inventory health, order queue, and sales metrics.
            </p>
          </div>
          <Link href="/manager/products/new">
            <Button variant="primary">
              <PlusCircle className="h-4 w-4" />
              Add Product
            </Button>
          </Link>
        </div>

        {analyticsQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : analyticsQuery.isError ? (
          <ErrorState
            title="Failed to load store analytics"
            message={
              analyticsQuery.error instanceof Error
                ? analyticsQuery.error.message
                : "Could not fetch store overview metrics."
            }
            onRetry={() => void analyticsQuery.refetch()}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Total Products", value: stats?.totalProducts ?? 0 },
                { label: "Available Products", value: stats?.availableProducts ?? 0 },
                { label: "Low Stock Products", value: stats?.lowStockProducts ?? 0 },
                { label: "Out of Stock", value: stats?.outOfStockProducts ?? 0 },
                { label: "Total Orders", value: stats?.totalOrders ?? 0 },
                { label: "Pending Orders", value: stats?.pendingOrders ?? 0 },
                { label: "Completed Orders", value: stats?.completedOrders ?? 0 },
                { label: "Total Sales", value: formatCurrency(stats?.totalSales ?? 0) },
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

            <div className="rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-5">
              <h2 className="font-serif text-xl font-semibold text-[var(--gb-text-primary)]">
                Store Sales Trend
              </h2>
              <div className="mt-4 h-72 w-full">
                {(stats?.salesSeries?.length ?? 0) === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-[var(--gb-text-secondary)]">
                    Sales data will appear as orders are placed.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats!.salesSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DE" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="sales" fill="#0B3B24" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
