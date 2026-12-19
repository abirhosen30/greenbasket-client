import { create } from "zustand";

interface CartUiState {
  itemCount: number;
  isAiDrawerOpen: boolean;
  setItemCount: (count: number) => void;
  setAiDrawerOpen: (open: boolean) => void;
}

export const useCartUiStore = create<CartUiState>((set) => ({
  itemCount: 0,
  isAiDrawerOpen: false,
  setItemCount: (itemCount) => set({ itemCount }),
  setAiDrawerOpen: (isAiDrawerOpen) => set({ isAiDrawerOpen }),
}));
