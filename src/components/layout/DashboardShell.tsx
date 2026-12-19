"use client";

import { LogOut, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartUiStore } from "@/store/useCartUiStore";
import type { UserRole } from "@/types";

export interface PortalNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

interface DashboardShellProps {
  allowedRoles: UserRole[];
  roleLabel: string;
  navItems: PortalNavItem[];
  children: React.ReactNode;
}

export function DashboardShell({
  allowedRoles,
  roleLabel,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const itemCount = useCartUiStore((s) => s.itemCount);

  React.useEffect(() => {
    if (!isHydrated) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      const target =
        user.role === "ADMIN" ? "/admin" : user.role === "MANAGER" ? "/manager" : "/dashboard";
      router.replace(target);
    }
  }, [isHydrated, user, allowedRoles, pathname, router]);

  const handleLogout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    clearAuth();
    toast.success("Signed out");
    router.push("/");
  };

  if (!isHydrated || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--gb-canvas)]">
        <div className="text-sm text-[var(--gb-text-secondary)]">Verifying session...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--gb-canvas)] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--gb-border)] bg-[var(--gb-surface)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <Badge variant="success">{roleLabel}</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="hidden sm:inline-flex rounded-full border border-[var(--gb-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
            >
              Browse Shop
            </Link>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gb-border)] px-3 py-1.5 text-xs font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[var(--gb-primary)]" />
              <span className="tabular-nums">Basket ({itemCount})</span>
            </Link>
            <span className="hidden md:inline text-sm font-medium text-[var(--gb-text-primary)]">
              {user.name}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-3 space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--gb-primary)] text-white"
                      : "text-[var(--gb-text-secondary)] hover:bg-[var(--gb-surface-muted)] hover:text-[var(--gb-text-primary)]"
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--gb-danger-text)] hover:bg-[var(--gb-danger-bg)] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Mobile Pill Tabs */}
        <nav className="flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium",
                  active
                    ? "bg-[var(--gb-primary)] text-white"
                    : "border border-[var(--gb-border)] bg-[var(--gb-surface)] text-[var(--gb-text-primary)]"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--gb-danger-text)]/30 bg-[var(--gb-danger-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--gb-danger-text)] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </nav>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
