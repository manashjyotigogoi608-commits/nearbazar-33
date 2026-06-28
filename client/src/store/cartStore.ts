import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  product_id: string;
  product_name: string;
  shop_id: string;
  shop_name: string;
  price: number;
  quantity: number;
  image_url?: string;
  stock_status: string;
  emoji?: string;
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      totalPrice: 0,

      addItem: (item) => {
        const existing = get().items.find(i => i.id === item.id);
        if (existing) {
          get().updateQuantity(item.id, existing.quantity + 1);
          return;
        }
        set((state) => ({
          items: [...state.items, item],
          totalItems: state.totalItems + 1,
          totalPrice: state.totalPrice + item.price
        }));
      },

      removeItem: (id) => {
        const item = get().items.find(i => i.id === id);
        if (!item) return;
        set((state) => ({
          items: state.items.filter(i => i.id !== id),
          totalItems: state.totalItems - item.quantity,
          totalPrice: state.totalPrice - (item.price * item.quantity)
        }));
      },

      updateQuantity: (id, quantity) => {
        const item = get().items.find(i => i.id === id);
        if (!item) return;
        const diff = quantity - item.quantity;
        set((state) => ({
          items: state.items.map(i => i.id === id ? { ...i, quantity } : i),
          totalItems: state.totalItems + diff,
          totalPrice: state.totalPrice + (diff * item.price)
        }));
      },

      clearCart: () => set({ items: [], totalItems: 0, totalPrice: 0 }),
    }),
    { name: 'nearshop-cart' }
  )
);
