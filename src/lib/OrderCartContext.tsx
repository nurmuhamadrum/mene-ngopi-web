"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { MenuItem, OrderItem } from "@/lib/types";

interface OrderCartContextType {
  items: OrderItem[];
  tableNumber: string;
  setTableNumber: (table: string) => void;
  addItem: (item: MenuItem, temperature?: "Hot" | "Ice", notes?: string) => void;
  updateQuantity: (itemId: string, temperature: "Hot" | "Ice" | undefined, delta: number) => void;
  removeItem: (itemId: string, temperature?: "Hot" | "Ice") => void;
  clearCart: () => void;
  totalQuantity: number;
  totalPrice: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const OrderCartContext = createContext<OrderCartContextType | undefined>(undefined);

const STORAGE_KEY = "mene_order_cart_v1";

export function OrderCartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [tableNumber, setTableNumber] = useState<string>("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount & auto-detect table from URL if present
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (parsed.tableNumber) setTableNumber(parsed.tableNumber);
      }

      // Check URL search params for table number
      const params = new URLSearchParams(window.location.search);
      const urlTable = params.get("table") || params.get("meja");
      if (urlTable) {
        setTableNumber(urlTable);
      }
    } catch (e) {
      console.warn("Error loading cart:", e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Save to localStorage whenever items or tableNumber change
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, tableNumber })
      );
    } catch (e) {
      console.warn("Error saving cart:", e);
    }
  }, [items, tableNumber, isHydrated]);

  const getItemPrice = (item: MenuItem, temp?: "Hot" | "Ice") => {
    if (temp === "Hot" && item.price_hot) return item.price_hot;
    if (temp === "Ice" && item.price_ice) return item.price_ice;
    return item.price;
  };

  const addItem = (item: MenuItem, temperature?: "Hot" | "Ice", notes?: string) => {
    setItems((prev) => {
      const effectivePrice = getItemPrice(item, temperature);
      const existingIdx = prev.findIndex(
        (i) => i.menuItem.id === item.id && i.temperature === temperature
      );

      if (existingIdx >= 0) {
        const updated = [...prev];
        const existing = updated[existingIdx];
        const newQty = existing.quantity + 1;
        updated[existingIdx] = {
          ...existing,
          quantity: newQty,
          subtotal: newQty * effectivePrice,
          notes: notes !== undefined ? notes : existing.notes,
        };
        return updated;
      }

      const newItem: OrderItem = {
        id: `ord-${item.id}-${temperature || "reg"}-${Date.now()}`,
        menuItem: item,
        quantity: 1,
        temperature,
        notes,
        subtotal: effectivePrice,
      };
      return [...prev, newItem];
    });
  };

  const updateQuantity = (itemId: string, temperature: "Hot" | "Ice" | undefined, delta: number) => {
    setItems((prev) => {
      return prev
        .map((i) => {
          if (i.menuItem.id === itemId && i.temperature === temperature) {
            const newQty = i.quantity + delta;
            if (newQty <= 0) return null;
            const price = getItemPrice(i.menuItem, i.temperature);
            return {
              ...i,
              quantity: newQty,
              subtotal: newQty * price,
            };
          }
          return i;
        })
        .filter(Boolean) as OrderItem[];
    });
  };

  const removeItem = (itemId: string, temperature?: "Hot" | "Ice") => {
    setItems((prev) =>
      prev.filter((i) => !(i.menuItem.id === itemId && i.temperature === temperature))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalQuantity = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const totalPrice = items.reduce((acc, curr) => acc + curr.subtotal, 0);

  return (
    <OrderCartContext.Provider
      value={{
        items,
        tableNumber,
        setTableNumber,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalQuantity,
        totalPrice,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </OrderCartContext.Provider>
  );
}

export function useOrderCart() {
  const context = useContext(OrderCartContext);
  if (!context) {
    throw new Error("useOrderCart must be used within an OrderCartProvider");
  }
  return context;
}
