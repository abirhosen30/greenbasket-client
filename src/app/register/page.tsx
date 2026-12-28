"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { User } from "@/types";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  photoUrl: z
    .string()
    .trim()
    .url("Photo URL must be a valid URL")
    .or(z.literal(""))
    .optional(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter"),
  role: z.enum(["CUSTOMER", "MANAGER"]),
  storeName: z.string().trim().optional(),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      photoUrl: "",
      password: "",
      role: "CUSTOMER",
      storeName: "",
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (values: RegisterValues) => {
    try {
      const signUpPayload = {
        name: values.name,
        email: values.email,
        password: values.password,
        image: values.photoUrl?.trim() || undefined,
        role: values.role,
        storeName: values.role === "MANAGER" ? values.storeName?.trim() || undefined : undefined,
      } as Parameters<typeof authClient.signUp.email>[0];

      const { error } = await authClient.signUp.email(signUpPayload);
      if (error) {
        toast.error(error.message || "Registration failed");
        return;
      }
      await authClient.signOut().catch(() => undefined);
      toast.success("Account created! Please sign in.");
      router.push("/login");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    }
  };

  const handleGoogleSuccess = (user: User) => {
    setUser(user);
    setHydrated(true);
    router.push(user.role === "MANAGER" ? "/manager" : "/dashboard");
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
        <div className="w-full max-w-lg rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-6 sm:p-8">
          <div className="text-center">
            <h1 className="font-serif text-3xl font-semibold text-[var(--gb-text-primary)]">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-[var(--gb-text-secondary)]">
              Join GreenBasket as a shopper or local Store Manager.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {/* Role Selection Toggle */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--gb-text-primary)]">
                Account Type
              </label>
              <div className="grid grid-cols-2 rounded-full border border-[var(--gb-border)] bg-[var(--gb-canvas)] p-1">
                <button
                  type="button"
                  onClick={() => setValue("role", "CUSTOMER")}
                  className={cn(
                    "rounded-full py-2 px-2 text-xs font-semibold transition-colors cursor-pointer",
                    selectedRole === "CUSTOMER"
                      ? "bg-[var(--gb-primary)] text-white"
                      : "text-[var(--gb-text-secondary)]"
                  )}
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setValue("role", "MANAGER")}
                  className={cn(
                    "rounded-full py-2 px-2 text-xs font-semibold transition-colors cursor-pointer",
                    selectedRole === "MANAGER"
                      ? "bg-[var(--gb-primary)] text-white"
                      : "text-[var(--gb-text-secondary)]"
                  )}
                >
                  Store Manager
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--gb-text-primary)]">
                  Full Name
                </label>
                <Input
                  placeholder="Nadia Rahman"
                  error={errors.name?.message}
                  {...register("name")}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--gb-text-primary)]">
                  Email Address
                </label>
                <Input
                  type="email"
                  placeholder="nadia@example.com"
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>
            </div>

            {selectedRole === "MANAGER" ? (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--gb-text-primary)]">
                  Store Name
                </label>
                <Input
                  placeholder="e.g., Meadowbrook Market"
                  error={errors.storeName?.message}
                  {...register("storeName")}
                />
              </div>
            ) : null}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--gb-text-primary)]">
                Photo URL
              </label>
              <Input
                type="url"
                placeholder="https://example.com/avatar.jpg"
                error={errors.photoUrl?.message}
                {...register("photoUrl")}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--gb-text-primary)]">
                Password
              </label>
              <Input
                type="password"
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                error={errors.password?.message}
                {...register("password")}
              />
              <p className="mt-1 text-[11px] text-[var(--gb-text-muted)]">
                Must contain at least 6 characters, one uppercase letter, and one lowercase letter.
              </p>
            </div>

            <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting} className="w-full">
              Create Account
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--gb-border)]" />
            <span className="text-xs text-[var(--gb-text-muted)]">or</span>
            <div className="h-px flex-1 bg-[var(--gb-border)]" />
          </div>

          <GoogleLoginButton onSuccess={handleGoogleSuccess} />

          <p className="mt-6 text-center text-sm text-[var(--gb-text-secondary)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[var(--gb-primary)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
