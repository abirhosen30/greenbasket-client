"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { MANAGER_NAV } from "@/app/manager/page";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { ApiResponse, Product } from "@/types";

export default function ManagerStorePage() {
  const queryClient = useQueryClient();
  const [editTarget, setEditTarget] = React.useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(null);

  const [editName, setEditName] = React.useState("");
  const [editRegularPrice, setEditRegularPrice] = React.useState("");
  const [editDiscountedPrice, setEditDiscountedPrice] = React.useState("");
  const [editStockQty, setEditStockQty] = React.useState("");
  const [editUnit, setEditUnit] = React.useState("");

  const productsQuery = useQuery({
    queryKey: ["manager", "products"],
    queryFn: async () =>
      (await apiFetch<ApiResponse<Product[]>>("/products/manager/mine")).data,
  });

  const openEdit = (p: Product) => {
    setEditTarget(p);
    setEditName(p.name);
    setEditRegularPrice(String(p.regularPrice));
    setEditDiscountedPrice(p.discountedPrice ? String(p.discountedPrice) : "");
    setEditStockQty(String(p.stockQty));
    setEditUnit(p.unit);
  };

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editTarget) return;
      return apiFetch(`/products/${editTarget._id}`, {
        method: "PATCH",
        body: {
          name: editName,
          regularPrice: Number(editRegularPrice),
          discountedPrice: editDiscountedPrice ? Number(editDiscountedPrice) : null,
          stockQty: Number(editStockQty),
          unit: editUnit,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager", "products"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "manager"] });
      toast.success("Product updated");
      setEditTarget(null);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Update failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) =>
      apiFetch(`/products/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager", "products"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "manager"] });
      toast.success("Product deleted");
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Delete failed"),
  });

  const products = productsQuery.data ?? [];

  return (
    <DashboardShell
      allowedRoles={["MANAGER"]}
      roleLabel="Store Manager"
      navItems={MANAGER_NAV}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)] sm:text-3xl">
              My Store Inventory
            </h1>
            <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
              Manage products, pricing, and stock levels for your assigned store.
            </p>
          </div>
          <Link href="/manager/products/new">
            <Button variant="primary">
              <PlusCircle className="h-4 w-4" />
              Add Product
            </Button>
          </Link>
        </div>

        {productsQuery.isLoading ? (
          <div className="text-sm text-[var(--gb-text-secondary)]">Loading store inventory...</div>
        ) : productsQuery.isError ? (
          <ErrorState
            title="Failed to load store inventory"
            message={
              productsQuery.error instanceof Error
                ? productsQuery.error.message
                : "Could not fetch your store products."
            }
            onRetry={() => void productsQuery.refetch()}
          />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products in your store yet"
            description="Add your first grocery product to start receiving customer orders."
            action={
              <Link href="/manager/products/new">
                <Button variant="primary">Add First Product</Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--gb-border)] text-xs text-[var(--gb-text-secondary)]">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gb-border)]">
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F1F2EC]">
                          <Image src={p.imageUrl} alt={p.name} fill sizes="40px" className="object-cover" />
                        </div>
                        <div>
                          <p className="font-medium text-[var(--gb-text-primary)]">{p.name}</p>
                          <p className="text-xs text-[var(--gb-text-muted)]">{p.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">{p.categoryName}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {p.discountedPrice ? (
                        <span>
                          {formatCurrency(p.discountedPrice)}{" "}
                          <span className="text-xs text-[var(--gb-text-muted)] line-through">
                            {formatCurrency(p.regularPrice)}
                          </span>
                        </span>
                      ) : (
                        formatCurrency(p.regularPrice)
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          p.stockQty <= 0 ? "danger" : p.stockQty <= 5 ? "warning" : "success"
                        }
                      >
                        {p.stockQty} left
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(p)}>
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteTarget(p)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Product"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <div>
            <label className="mb-1 block text-xs font-medium">Product Name</label>
            <Input value={editName} onChange={(e) => setEditName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Regular Price ($)</label>
              <Input
                type="number"
                step="0.01"
                value={editRegularPrice}
                onChange={(e) => setEditRegularPrice(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Discounted Price ($)</label>
              <Input
                type="number"
                step="0.01"
                value={editDiscountedPrice}
                onChange={(e) => setEditDiscountedPrice(e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Stock Quantity</label>
              <Input
                type="number"
                value={editStockQty}
                onChange={(e) => setEditStockQty(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Unit</label>
              <Input value={editUnit} onChange={(e) => setEditUnit(e.target.value)} required />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={updateMutation.isPending}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget._id)}
        isLoading={deleteMutation.isPending}
        title="Delete product?"
        description={`Remove "${deleteTarget?.name}" from your store catalog?`}
        confirmLabel="Delete Product"
      />
    </DashboardShell>
  );
}
