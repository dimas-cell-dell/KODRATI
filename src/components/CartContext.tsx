"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getEffectiveRetailPrice } from "@/lib/domain";
import type { ShellCartItem } from "./AppShell";

const STORAGE_KEY = "kodrati_cart_v1";

export interface AddCartProductInput {
  id: string;
  name: string;
  retailPrice: number;
  wholesalePrice: number;
  minWholesaleQty: number;
  discountPercent: number;
  unit: string;
  stock: number;
  imageUrl: string;
  storeTier?: string;
  cooperationScheme?: string;
}

interface CartContextValue {
  items: ShellCartItem[];
  totalCount: number;
  subtotal: number;
  addItem: (product: AddCartProductInput) => Promise<{ ok: boolean; error?: string }>;
  updateQty: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue>({
  items: [],
  totalCount: 0,
  subtotal: 0,
  addItem: async () => ({ ok: false }),
  updateQty: async () => {},
  clearCart: () => {},
});

export function useCart() {
  return useContext(CartContext);
}

function readStoredCart(userId: string): ShellCartItem[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_KEY}:${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ShellCartItem[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredCart(userId: string, items: ShellCartItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${STORAGE_KEY}:${userId}`, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function CartProvider({
  userId,
  initialItems,
  children,
}: {
  userId: string;
  initialItems: ShellCartItem[];
  children: React.ReactNode;
}) {
  const [items, setItems] = useState<ShellCartItem[]>(initialItems);
  const [hydratedUser, setHydratedUser] = useState<string | null>(null);

  // Hydrate from localStorage on mount or user switch (critical for Vercel serverless where /tmp DB varies per Lambda!)
  useEffect(() => {
    const stored = readStoredCart(userId);
    if (stored !== null) {
      setItems(stored);
    } else {
      setItems(initialItems);
      writeStoredCart(userId, initialItems);
    }
    setHydratedUser(userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    if (hydratedUser === userId) {
      writeStoredCart(userId, items);
    }
  }, [items, userId, hydratedUser]);

  const addItem = useCallback(
    async (product: AddCartProductInput): Promise<{ ok: boolean; error?: string }> => {
      if (product.stock <= 0) {
        return { ok: false, error: "Stok produk sedang habis." };
      }

      // 1. Optimistic immediate client update so sticky cart bar & topbar badge appear instantaneously (0ms)
      let exceededStock = false;
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.product.id === product.id);
        if (idx >= 0) {
          const nextQty = prev[idx].quantity + 1;
          if (nextQty > product.stock) {
            exceededStock = true;
            return prev;
          }
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: nextQty };
          return copy;
        }
        return [
          {
            id: `local-${product.id}`,
            quantity: 1,
            product,
          },
          ...prev,
        ];
      });

      if (exceededStock) {
        return { ok: false, error: `Stok tersedia hanya ${product.stock} ${product.unit}.` };
      }

      // 2. Sync to server SQLite cart in background (best-effort for local/persistent DB)
      try {
        await fetch("/api/marketplace/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id, quantity: 1, mode: "increment" }),
        });
      } catch {
        // Local cart state remains authoritative even across Vercel serverless Lambdas
      }

      return { ok: true };
    },
    []
  );

  const updateQty = useCallback(async (productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.product.id !== productId);
      }
      return prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(quantity, Math.max(1, i.product.stock)) }
          : i
      );
    });

    try {
      await fetch("/api/marketplace/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: Math.max(0, quantity), mode: "set" }),
      });
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    writeStoredCart(userId, []);
  }, [userId]);

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const unit =
          item.quantity >= item.product.minWholesaleQty
            ? item.product.wholesalePrice
            : getEffectiveRetailPrice(item.product.retailPrice, item.product.discountPercent);
        return sum + unit * item.quantity;
      }, 0),
    [items]
  );

  const value = useMemo(
    () => ({ items, totalCount, subtotal, addItem, updateQty, clearCart }),
    [items, totalCount, subtotal, addItem, updateQty, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
