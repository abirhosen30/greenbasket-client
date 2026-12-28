"use client";

import { ChevronDown, LogOut, Menu, ShoppingBag, Sparkles, User as UserIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useCart } from "@/hooks/useCart";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartUiStore } from "@/store/useCartUiStore";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const itemCount = useCartUiStore((s) => s.itemCount);
  const setAiDrawerOpen = useCartUiStore((s) => s.setAiDrawerOpen);
  useCart();

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "MANAGER"
        ? "/manager"
        : "/dashboard";

  const profileHref =
    user?.role === "ADMIN"
      ? "/admin/profile"
      : user?.role === "MANAGER"
        ? "/manager/profile"
        : "/profile";

  const handleLogout = async () => {
    try {
      await authClient.signOut();
    } catch {
      // Clear local auth state even if network call fails
    }
    clearAuth();
    setDropdownOpen(false);
    setMobileOpen(false);
    toast.success("Signed out");
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    ...(user ? [{ href: dashboardHref, label: "Dashboard" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--gb-border)] bg-[var(--gb-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <BrandLogo />
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--gb-primary)] text-white"
                      : "text-[var(--gb-text-secondary)] hover:bg-[var(--gb-surface-muted)] hover:text-[var(--gb-text-primary)]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAiDrawerOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--gb-border)] bg-[var(--gb-primary-tint)] px-3.5 py-1.5 text-xs font-medium text-[var(--gb-primary)] hover:bg-[#d7ebd9] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Assistant
          </button>

          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="h-4 w-4 text-[var(--gb-primary)]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gb-primary)] px-1.5 font-mono text-xs font-semibold text-white tabular-nums">
              {itemCount}
            </span>
          </Link>

          {!user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-8 items-center justify-center rounded-full border border-[var(--gb-border-strong)] bg-[var(--gb-surface)] px-3.5 text-xs font-medium text-[var(--gb-text-primary)] transition-colors hover:bg-[var(--gb-surface-muted)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center justify-center rounded-full bg-[var(--gb-primary)] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[var(--gb-primary-hover)]"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] py-1 pl-1.5 pr-3 text-sm font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)] cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--gb-primary)] text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--gb-text-secondary)]" />
              </button>

              {dropdownOpen ? (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-1.5 shadow-lg">
                  <div className="px-3 py-2 border-b border-[var(--gb-border)]">
                    <p className="truncate text-xs font-semibold text-[var(--gb-text-primary)]">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-[var(--gb-text-secondary)]">
                      {user.role}
                    </p>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
                  >
                    <UserIcon className="h-4 w-4 text-[var(--gb-text-secondary)]" />
                    Dashboard
                  </Link>
                  <Link
                    href={profileHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
                  >
                    <UserIcon className="h-4 w-4 text-[var(--gb-text-secondary)]" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-[var(--gb-danger-text)] hover:bg-[var(--gb-danger-bg)] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          )}

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full p-2 text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)] md:hidden cursor-pointer"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[var(--gb-border)] bg-[var(--gb-surface)] px-4 py-4 md:hidden space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setAiDrawerOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[var(--gb-primary)] hover:bg-[var(--gb-primary-tint)] cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            AI Grocery Assistant
          </button>

          {!user ? (
            <div className="flex gap-2 pt-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-[var(--gb-border-strong)] bg-[var(--gb-surface)] px-5 text-sm font-medium text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-[var(--gb-primary)] px-5 text-sm font-medium text-white hover:bg-[var(--gb-primary-hover)]"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="border-t border-[var(--gb-border)] pt-2 space-y-1">
              <Link
                href={profileHref}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm text-[var(--gb-text-primary)] hover:bg-[var(--gb-surface-muted)]"
              >
                My Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-[var(--gb-danger-text)] hover:bg-[var(--gb-danger-bg)] cursor-pointer"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      ) : null}
    </header>
  );
}
