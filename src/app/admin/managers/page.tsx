"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ADMIN_NAV } from "@/app/admin/page";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { apiFetch } from "@/lib/api";
import type { AdminManagerRow, ApiResponse } from "@/types";

export default function AdminManagersPage() {
  const queryClient = useQueryClient();

  const managersQuery = useQuery({
    queryKey: ["admin", "managers"],
    queryFn: async () =>
      (await apiFetch<ApiResponse<AdminManagerRow[]>>("/admin/managers")).data,
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiFetch(`/admin/managers/${id}/status`, {
        method: "PATCH",
        body: { isActive },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "managers"] });
      toast.success("Store manager status updated");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to update status"),
  });

  const managers = managersQuery.data ?? [];

  return (
    <DashboardShell
      allowedRoles={["ADMIN"]}
      roleLabel="Platform Admin"
      navItems={ADMIN_NAV}
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
            Manage Store Managers
          </h1>
          <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
            View registered store managers and activate or deactivate their store accounts.
          </p>
        </div>

        {managersQuery.isLoading ? (
          <div className="text-sm text-[var(--gb-text-secondary)]">Loading managers...</div>
        ) : managersQuery.isError ? (
          <ErrorState
            title="Failed to load store managers"
            message={
              managersQuery.error instanceof Error
                ? managersQuery.error.message
                : "Could not fetch registered store managers."
            }
            onRetry={() => void managersQuery.refetch()}
          />
        ) : managers.length === 0 ? (
          <EmptyState
            title="No store managers registered"
            description="Store manager accounts will appear here once registered."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--gb-border)] text-xs text-[var(--gb-text-secondary)]">
                  <th className="px-4 py-3">Manager</th>
                  <th className="px-4 py-3">Assigned Store</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gb-border)]">
                {managers.map((m) => (
                  <tr key={m._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--gb-text-primary)]">{m.name}</p>
                      <p className="text-xs text-[var(--gb-text-muted)]">{m.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{m.storeName || "Unassigned"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={m.isActive ? "success" : "danger"}>
                        {m.isActive ? "Active" : "Deactivated"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant={m.isActive ? "danger" : "primary"}
                        isLoading={toggleMutation.isPending}
                        onClick={() =>
                          toggleMutation.mutate({ id: m._id, isActive: !m.isActive })
                        }
                      >
                        {m.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
