"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, User } from "@/types";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");
  const setUser = useAuthStore((s) => s.setUser);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  const navigateAfterLogin = (user: User) => {
    setUser(user);
    setHydrated(true);
    if (redirectTarget && redirectTarget.startsWith("/")) {
      router.push(redirectTarget);
      return;
    }
    const roleHome =
      user.role === "ADMIN"
        ? "/admin"
        : user.role === "MANAGER"
          ? "/manager"
          : "/dashboard";
    router.push(roleHome);
  };

  const onSubmit = async (values: LoginValues) => {
    try {
      const res = await apiFetch<ApiResponse<{ user: User }>>("/auth/login", {
        method: "POST",
        body: { email: values.email, password: values.password },
      });
      toast.success(`Welcome back, ${res.data.user.name}`);
      navigateAfterLogin(res.data.user);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid email or password");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--gb-canvas)] flex flex-col">
      <header className="border-b border-[var(--gb-border)] bg-[var(--gb-surface)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--gb-text-secondary)] hover:text-[var(--gb-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Marketplace
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-6 sm:p-8">
          <div className="text-center">
            <h1 className="font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-[var(--gb-text-secondary)]">
              Sign in to manage your basket, orders, or store inventory.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--gb-text-primary)]">
                Email Address
              </label>
              <Input
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-[var(--gb-text-primary)]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[var(--gb-primary)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register("password")}
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--gb-text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                className="accent-[var(--gb-primary)]"
                {...register("rememberMe")}
              />
              Keep me signed in
            </label>

            <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting} className="w-full">
              Sign In
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--gb-border)]" />
            <span className="text-xs text-[var(--gb-text-muted)]">or</span>
            <div className="h-px flex-1 bg-[var(--gb-border)]" />
          </div>

          <GoogleLoginButton onSuccess={navigateAfterLogin} />

          <p className="mt-6 text-center text-sm text-[var(--gb-text-secondary)]">
            New to GreenBasket?{" "}
            <Link
              href="/register"
              className="font-semibold text-[var(--gb-primary)] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[var(--gb-canvas)]" />}>
      <LoginContent />
    </React.Suspense>
  );
}
