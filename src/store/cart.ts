"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/product";



export type CartVariantMeta = {
  variantId?: string;
  variantLabel?: string;
  unitPrice?: number; // price for the selected variant (or override)
};

export type CartItem = {
  // keep the Product fields
  id: number | string;
  slug: string;
  name: string;
  price: number;
  salePrice?: number | null;
  inStock: boolean;
  short?: string;
  description?: string;
  images?: string[];

  // cart fields
  qty: number;
  key: string; // unique key per (product + variant)
  variantId?: string;
  variantLabel?: string;
  unitPrice: number; // saved price per unit at the time of adding
};

type CartState = {
  items: CartItem[];

  add: (p: Product, qty?: number, meta?: CartVariantMeta) => void;
  remove: (key: string) => void;

  inc: (key: string) => void;
  dec: (key: string) => void;

  setQty: (key: string, qty: number) => void;
  clear: () => void;

  itemsCount: () => number;
  subtotal: () => number;
};

function clampQty(n: number) {
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(99, Math.floor(n)));
}

function getUnitPrice(p: Product, meta?: CartVariantMeta) {
  // meta.unitPrice has priority (variant)
  if (typeof meta?.unitPrice === "number") return meta.unitPrice;

  // fallback to product pricing
  const sale = (p as any).salePrice;
  if (typeof sale === "number" && sale > 0) return sale;

  return (p as any).price;
}

function makeKey(p: Product, meta?: CartVariantMeta) {
  // unique per product + variant
  return `${p.id}::${meta?.variantId ?? "base"}`;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (p, qty = 1, meta) => {
        const q = clampQty(qty);
        const key = makeKey(p, meta);
        const unitPrice = getUnitPrice(p, meta);

        set((state) => {
          const idx = state.items.findIndex((it) => it.key === key);

          // If item exists: increase qty
          if (idx !== -1) {
            const copy = [...state.items];
            const current = copy[idx];
            copy[idx] = {
              ...current,
              qty: clampQty(current.qty + q),
              // keep latest label/price just in case
              variantId: meta?.variantId ?? current.variantId,
              variantLabel: meta?.variantLabel ?? current.variantLabel,
              unitPrice: unitPrice ?? current.unitPrice,
            };
            return { items: copy };
          }

          // Else: create new cart item
          const newItem: CartItem = {
            id: (p as any).id,
            slug: (p as any).slug,
            name: (p as any).name,
            price: (p as any).price,
            salePrice: (p as any).salePrice ?? null,
            inStock: (p as any).inStock ?? true,
            short: (p as any).short,
            description: (p as any).description,
            images: (p as any).images ?? [],

            qty: q,
            key,

            variantId: meta?.variantId,
            variantLabel: meta?.variantLabel,
            unitPrice,
          };

          return { items: [newItem, ...state.items] };
        });
      },

      remove: (key) => {
        set((state) => ({ items: state.items.filter((it) => it.key !== key) }));
      },

      inc: (key) => {
        set((state) => ({
          items: state.items.map((it) =>
            it.key === key ? { ...it, qty: clampQty(it.qty + 1) } : it
          ),
        }));
      },

      dec: (key) => {
        set((state) => ({
          items: state.items
            .map((it) =>
              it.key === key ? { ...it, qty: clampQty(it.qty - 1) } : it
            )
            // if qty becomes 0 (won't happen due to clamp), keep safe:
            .filter((it) => it.qty >= 1),
        }));
      },

      setQty: (key, qty) => {
        const q = clampQty(qty);
        set((state) => ({
          items: state.items.map((it) => (it.key === key ? { ...it, qty: q } : it)),
        }));
      },

      clear: () => set({ items: [] }),

      itemsCount: () => {
        return get().items.reduce((sum, it) => sum + (it.qty || 0), 0);
      },

      subtotal: () => {
        return get().items.reduce((sum, it) => sum + it.unitPrice * it.qty, 0);
      },
    }),
    {
      name: "vitacore_cart_v1",
      version: 1,
      // لو حصل تغيير مستقبلاً في الشكل
      migrate: (persisted: any) => persisted,
    }
  )
);
