"use client";

import { useMutation } from "@tanstack/react-query";
import * as React from "react";
import { toast } from "sonner";
import { DashboardShell, PortalNavItem } from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, User, UserRole } from "@/types";

interface ProfileFormProps {
  user: User;
}

export function ProfileForm({ user }: ProfileFormProps) {
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = React.useState(user.name || "");
  const [phone, setPhone] = React.useState(user.phone || "");
  const [address, setAddress] = React.useState(user.address || "");
  const [photoUrl, setPhotoUrl] = React.useState(user.photoUrl || "");

  const updateMutation = useMutation({
    mutationFn: async () => {
      const trimmedPhotoUrl = photoUrl.trim();
      const body: Record<string, string> = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      };
      if (trimmedPhotoUrl) {
        body.photoUrl = trimmedPhotoUrl;
      }
      return apiFetch<ApiResponse<User>>("/users/profile", {
        method: "PATCH",
        body,
      });
    },
    onSuccess: (res) => {
      setUser(res.data);
      toast.success("Profile updated");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to update profile"),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        updateMutation.mutate();
      }}
      className="space-y-4"
    >
      <div>
        <label className="mb-1 block text-xs font-medium">Email (Read-only)</label>
        <Input value={user.email || ""} disabled />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium">Full Name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium">Photo URL</label>
        <Input
          type="url"
          value={photoUrl}
          onChange={(e) => setPhotoUrl(e.target.value)}
          placeholder="Leave blank to keep current photo"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium">Phone Number</label>
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium">Delivery Address</label>
        <Input value={address} onChange={(e) => setAddress(e.target.value)} />
      </div>

      <Button type="submit" isLoading={updateMutation.isPending}>
        Save Changes
      </Button>
    </form>
  );
}

interface ProfilePortalViewProps {
  allowedRoles: UserRole[];
  roleLabel: string;
  navItems: PortalNavItem[];
}

export function ProfilePortalView({
  allowedRoles,
  roleLabel,
  navItems,
}: ProfilePortalViewProps) {
  const user = useAuthStore((s) => s.user);

  return (
    <DashboardShell
      allowedRoles={allowedRoles}
      roleLabel={roleLabel}
      navItems={navItems}
    >
      <div className="max-w-xl rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-6 space-y-5">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
            Personal Information
          </h1>
          <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
            Update your name, contact details, and default delivery address.
          </p>
        </div>

        {user ? <ProfileForm key={user._id} user={user} /> : null}
      </div>
    </DashboardShell>
  );
}
