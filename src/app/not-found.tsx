import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--gb-canvas)] px-4 text-center">
      <BrandLogo className="mb-8" />
      <div className="max-w-md rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--gb-primary-tint)] text-[var(--gb-primary)]">
          <Compass className="h-6 w-6" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--gb-primary)]">
          Error 404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
          Aisle Not Found
        </h1>
        <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">Browse Shop</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
