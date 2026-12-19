import { create } from 'zustand';
import { cartService } from '@/services/api';
import type { CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  loading: boolean;
  fetch: () => Promise<void>;
  add: (productId: string, quantity?: number) => Promise<void>;
  update: (cartItemId: string, quantity: number) => Promise<void>;
  remove: (cartItemId: string) => Promise<void>;
  setLocal: (items: CartItem[], subtotal: number, itemCount: number) => void;
}

export const useCart = create<CartState>((set) => ({
  items: [],
  subtotal: 0,
  itemCount: 0,
  loading: false,
  setLocal: (items, subtotal, itemCount) => set({ items, subtotal, itemCount }),
  fetch: async () => {
    set({ loading: true });
    try {
      const data = await cartService.get();
      const cart = data.data;
      set({ items: cart?.items || [], subtotal: cart?.subtotal || 0, itemCount: cart?.item_count || 0, loading: false });
    } catch {
      set({ loading: false });
    }
  },
  add: async (productId, quantity = 1) => {
    await cartService.add({ product_id: productId, quantity });
    const data = await cartService.get();
    const cart = data.data;
    set({ items: cart?.items || [], subtotal: cart?.subtotal || 0, itemCount: cart?.item_count || 0 });
  },
  update: async (cartItemId, quantity) => {
    await cartService.update(cartItemId, { quantity });
    const data = await cartService.get();
    const cart = data.data;
    set({ items: cart?.items || [], subtotal: cart?.subtotal || 0, itemCount: cart?.item_count || 0 });
  },
  remove: async (cartItemId) => {
    await cartService.remove(cartItemId);
    const data = await cartService.get();
    const cart = data.data;
    set({ items: cart?.items || [], subtotal: cart?.subtotal || 0, itemCount: cart?.item_count || 0 });
  },
}));
