"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--gb-warning-bg)] text-[var(--gb-warning-text)]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-[var(--gb-text-secondary)]">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" onClick={reset}>
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
