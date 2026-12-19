"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch } from "@/lib/api";
import type { ApiResponse } from "@/types";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [token, setToken] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [step, setStep] = React.useState<"request" | "reset">("request");
  const [loading, setLoading] = React.useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<ApiResponse<{ devResetToken?: string }>>("/auth/forgot-password", {
        method: "POST",
        body: { email },
      });
      if (res.data?.devResetToken) {
        setToken(res.data.devResetToken);
        toast.info("Development reset token pre-filled.");
      } else {
        toast.success("If an account exists, reset instructions were issued.");
      }
      setStep("reset");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not process request");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: { email, token, newPassword },
      });
      toast.success("Password updated! You can now sign in.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--gb-canvas)] flex flex-col">
      <header className="border-b border-[var(--gb-border)] bg-[var(--gb-surface)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--gb-text-secondary)] hover:text-[var(--gb-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-6 sm:p-8">
          <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
            Reset Password
          </h1>
          <p className="mt-1.5 text-sm text-[var(--gb-text-secondary)]">
            {step === "request"
              ? "Enter your account email to receive a password reset token."
              : "Enter your reset token and choose a new password."}
          </p>

          {step === "request" ? (
            <form onSubmit={handleRequest} className="mt-6 space-y-4">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <Button type="submit" isLoading={loading} className="w-full">
                Request Reset Token
              </Button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="mt-6 space-y-4">
              <Input
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Reset token"
              />
              <Input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (6+ chars, upper & lowercase)"
              />
              <Button type="submit" isLoading={loading} className="w-full">
                Update Password
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
