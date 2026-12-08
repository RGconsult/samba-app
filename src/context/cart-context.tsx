import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { MenuItem } from '@/lib/catalog';

export interface CartItem extends MenuItem {
  /** Shop slug (dynamic, from the backend). */
  brandId: string;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (item: MenuItem, brandId: string, quantity?: number) => void;
  incrementItem: (id: string) => void;
  decrementItem: (id: string) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  totalCount: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback((item: MenuItem, brandId: string, quantity = 1) => {
    const qtyToAdd = Math.max(1, Math.round(quantity));
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, ...item, qty: i.qty + qtyToAdd } : i));
      }
      return [...prev, { ...item, brandId, qty: qtyToAdd }];
    });
  }, []);

  const incrementItem = useCallback((id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)));
  }, []);

  const decrementItem = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0),
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);
  const totalPrice = useMemo(() => items.reduce((sum, i) => sum + i.qty * i.price, 0), [items]);

  const value = useMemo<CartContextValue>(
    () => ({ items, addItem, incrementItem, decrementItem, removeItem, clear, totalCount, totalPrice }),
    [items, addItem, incrementItem, decrementItem, removeItem, clear, totalCount, totalPrice],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
