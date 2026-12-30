import React, { createContext, useContext, useEffect, useState } from 'react';
import type { BrandConfig, CartItem, Product } from '../types/mall';


interface CartContextType {
  cart: CartItem[];
  addToCart: (brand: BrandConfig, product: Product, selectedOption: string) => void;
  updateQty: (index: number, delta: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  toast: string | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('lf_mall_cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('lf_mall_cart', JSON.stringify(cart));
  }, [cart]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3000);
  };

  const addToCart = (
    brand: BrandConfig,
    product: Product,
    selectedOption: string
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.id === product.id && item.option === selectedOption
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          id: product.id,
          brandId: brand.id,
          brandName: brand.name,
          name: product.name,
          price: Number(product.price),
          image_url: product.image_url || null,
          emoji: product.emoji || brand.emoji,
          optionLabel: product.option_label || 'Option',
          option: selectedOption,
          qty: 1,
        },
      ];
    });
    showToast(`Added ${product.name} to your mall bag!`);
  };

  const updateQty = (index: number, delta: number) => {
    setCart((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], qty: updated[index].qty + delta };
      return updated[index].qty <= 0
        ? updated.filter((_, i) => i !== index)
        : updated;
    });
  };

  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQty,
        clearCart,
        totalItems,
        subtotal,
        toast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
