"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine } from "@/lib/types";

interface CartState {
  lines: CartLine[];
  add: (product: CartLine["product"], quantity?: number) => void;
  remove: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (product, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.product.id === product.id);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.product.id === product.id
                  ? { ...l, quantity: Math.min(l.quantity + quantity, Math.max(product.stock, 1)) }
                  : l,
              ),
            };
          }
          return { lines: [...s.lines, { product, quantity }] };
        }),
      remove: (productId) => set((s) => ({ lines: s.lines.filter((l) => l.product.id !== productId) })),
      setQuantity: (productId, quantity) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.product.id === productId ? { ...l, quantity } : l))
            .filter((l) => l.quantity > 0),
        })),
      clear: () => set({ lines: [] }),
    }),
    { name: "cart-v1" },
  ),
);

export const cartTotal = (lines: CartLine[]): number =>
  lines.reduce((sum, l) => sum + Number(l.product.price) * l.quantity, 0);

export const cartCount = (lines: CartLine[]): number => lines.reduce((sum, l) => sum + l.quantity, 0);
