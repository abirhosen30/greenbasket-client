"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { MANAGER_NAV } from "@/app/manager/page";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, Category } from "@/types";

export default function AddProductPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [regularPrice, setRegularPrice] = React.useState("");
  const [discountedPrice, setDiscountedPrice] = React.useState("");
  const [unit, setUnit] = React.useState("");
  const [stockQty, setStockQty] = React.useState("");
  const [uploading, setUploading] = React.useState(false);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await apiFetch<ApiResponse<Category[]>>("/categories")).data,
  });

  const resolvedCategoryId = categoryId || categoriesQuery.data?.[0]?._id || "";

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await apiFetch<ApiResponse<{ url: string }>>("/uploads/image", {
        method: "POST",
        body: formData,
      });
      setImageUrl(res.data.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const createMutation = useMutation({
    mutationFn: async () =>
      apiFetch("/products", {
        method: "POST",
        body: {
          name,
          description,
          categoryId: resolvedCategoryId,
          imageUrl,
          regularPrice: Number(regularPrice),
          discountedPrice: discountedPrice ? Number(discountedPrice) : null,
          unit,
          stockQty: Number(stockQty),
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager", "products"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "manager"] });
      toast.success("Product added to your store!");
      router.push("/manager/store");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to add product"),
  });

  return (
    <DashboardShell
      allowedRoles={["MANAGER"]}
      roleLabel="Store Manager"
      navItems={MANAGER_NAV}
    >
      <div className="max-w-2xl rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-6 space-y-5">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--gb-text-primary)]">
            Add New Grocery Product
          </h1>
          <p className="mt-1 text-sm text-[var(--gb-text-secondary)]">
            Publish a new item to your assigned store inventory.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Store Name</label>
              <Input value={user?.storeName || "Assigned Store"} disabled />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Category</label>
              <select
                value={resolvedCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="h-10 w-full rounded-[10px] border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3 text-sm"
              >
                {(categoriesQuery.data ?? []).map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Product Name</label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Organic Hass Avocados"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe freshness, origin, and packaging..."
              className="w-full rounded-[10px] border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3.5 py-2 text-sm focus:border-[var(--gb-primary)] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium">Product Image</label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                type="url"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste image URL or upload a file"
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--gb-border-strong)] bg-[var(--gb-surface-muted)] px-4 py-2 text-xs font-medium hover:bg-[#EFEFE9]">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Uploading..." : "Upload File"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Regular Price ($)</label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Discounted ($)</label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={discountedPrice}
                onChange={(e) => setDiscountedPrice(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Unit</label>
              <Input
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="1 kg / 500ml"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Stock Qty</label>
              <Input
                type="number"
                min="0"
                required
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
              />
            </div>
          </div>

          <Button type="submit" size="lg" isLoading={createMutation.isPending}>
            Add Product
          </Button>
        </form>
      </div>
    </DashboardShell>
  );
}
