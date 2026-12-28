"use client";

import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/useAuthStore";

export default function PaymentCancelPage() {
  const user = useAuthStore((s) => s.user);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gb-warning-bg)] text-[var(--gb-warning-text)]">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
            Payment Cancelled
          </h1>
          <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
            You cancelled the payment session. No charges were made and your basket is still intact.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/cart">
              <Button variant="primary">Return to Cart</Button>
            </Link>
            <Link href="/shop">
              <Button variant="outline">Continue Shopping</Button>
            </Link>
            {user?.role === "ADMIN" || user?.role === "MANAGER" ? (
              <Link href={user.role === "ADMIN" ? "/admin" : "/manager"}>
                <Button variant="outline">
                  Back to {user.role === "ADMIN" ? "Admin" : "Manager"} Dashboard
                </Button>
              </Link>
            ) : null}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
