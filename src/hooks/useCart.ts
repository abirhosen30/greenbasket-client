"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartUiStore } from "@/store/useCartUiStore";
import type { ApiResponse, CartData } from "@/types";

export function useCart() {
  const user = useAuthStore((s) => s.user);
  const setItemCount = useCartUiStore((s) => s.setItemCount);
  const queryClient = useQueryClient();
  const router = useRouter();

  const cartQuery = useQuery({
    queryKey: ["cart", user?._id],
    queryFn: async () => {
      const res = await apiFetch<ApiResponse<CartData>>("/cart");
      return res.data;
    },
    enabled: Boolean(user),
  });

  React.useEffect(() => {
    if (!user) {
      setItemCount(0);
    } else if (cartQuery.data) {
      setItemCount(cartQuery.data.summary.totalQuantity);
    }
  }, [user, cartQuery.data, setItemCount]);

  const addMutation = useMutation({
    mutationFn: async ({ productId, quantity = 1 }: { productId: string; quantity?: number }) => {
      if (!user) {
        router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
        throw new Error("AUTH_REQUIRED");
      }
      const res = await apiFetch<ApiResponse<CartData>>("/cart/items", {
        method: "POST",
        body: { productId, quantity },
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["cart", user?._id], data);
      setItemCount(data.summary.totalQuantity);
      toast.success("Added to your basket");
    },
    onError: (err) => {
      if (err.message === "AUTH_REQUIRED") {
        toast.info("Please sign in to add items to your basket");
        return;
      }
      toast.error(err.message || "Could not add item to basket");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: string; quantity: number }) => {
      const res = await apiFetch<ApiResponse<CartData>>(`/cart/items/${productId}`, {
        method: "PATCH",
        body: { quantity },
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["cart", user?._id], data);
      setItemCount(data.summary.totalQuantity);
    },
    onError: (err) => toast.error(err.message || "Failed to update quantity"),
  });

  const removeMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await apiFetch<ApiResponse<CartData>>(`/cart/items/${productId}`, {
        method: "DELETE",
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["cart", user?._id], data);
      setItemCount(data.summary.totalQuantity);
      toast.success("Removed from basket");
    },
    onError: (err) => toast.error(err.message || "Failed to remove item"),
  });

  return {
    cart: cartQuery.data ?? {
      items: [],
      summary: { totalQuantity: 0, subtotal: 0, discount: 0, totalPrice: 0 },
    },
    isLoading: cartQuery.isLoading,
    addToCart: addMutation.mutate,
    isAdding: addMutation.isPending,
    updateQuantity: updateMutation.mutate,
    removeItem: removeMutation.mutate,
    refetchCart: cartQuery.refetch,
  };
}
