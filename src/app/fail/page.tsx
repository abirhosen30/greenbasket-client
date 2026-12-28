"use client";

import { XCircle } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/useAuthStore";

export default function PaymentFailPage() {
  const user = useAuthStore((s) => s.user);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gb-danger-bg)] text-[var(--gb-danger-text)]">
            <XCircle className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
            Payment Failed
          </h1>
          <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
            We could not verify your payment. Your basket items have been preserved so you can try again.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/cart">
              <Button variant="primary">Return to Cart</Button>
            </Link>
            <Link href="/shop">
              <Button variant="outline">Browse Shop</Button>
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
