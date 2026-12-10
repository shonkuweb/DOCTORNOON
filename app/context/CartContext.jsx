"use client";

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const refreshProducts = useCallback(async (signal) => {
    try {
      const response = await fetch("/api/products", { cache: "no-store", signal });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) throw new Error("Unable to load products");
      setProducts(data);
      setProductsError(false);
    } catch (error) {
      if (error.name !== "AbortError") setProductsError(true);
    } finally {
      if (!signal?.aborted) setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let controller;
    const refresh = async () => {
      controller?.abort();
      const requestController = new AbortController();
      controller = requestController;
      if (active) await refreshProducts(requestController.signal);
    };
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    const channels = typeof BroadcastChannel !== "undefined" ? ["store-products", "store-categories"].map(name => new BroadcastChannel(name)) : [];
    channels.forEach(channel => { channel.onmessage = refresh; });
    return () => {
      active = false; controller?.abort(); channels.forEach(channel => channel.close());
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refreshProducts]);

  useEffect(() => {
    const saved = localStorage.getItem("blooming-partners-cart");
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch {
        setItems([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("blooming-partners-cart", JSON.stringify(items));
  }, [items]);

  const addItem = (slug, qty = 1, variant = null, fallbackProduct = null) => {
    const product = products.find(p => p.slug === slug) || fallbackProduct;
    if (!product || product.inStock === false || !Number.isInteger(qty) || qty < 1) return;
    setItems((prev) => {
      const found = prev.find((i) => i.slug === slug && i.variant === variant);
      if (found) {
        return prev.map((i) => (i.slug === slug && i.variant === variant ? { ...i, qty: i.qty + qty } : i));
      }
      const snapshot = fallbackProduct && !products.some(p => p.slug === slug)
        ? {
            title: fallbackProduct.title,
            subtitle: fallbackProduct.subtitle || "",
            price: fallbackProduct.price,
            oldPrice: fallbackProduct.oldPrice || "",
            image: fallbackProduct.image || "",
          }
        : null;
      return [...prev, { slug, qty, variant, ...(snapshot ? { snapshot } : {}) }];
    });
  };

  const showCartAfterAdd = () => {
    setIsSidebarOpen(true);
  };

  const updateQty = (slug, variant, qty) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => !(i.slug === slug && i.variant === variant)));
      return;
    }
    setItems((prev) => prev.map((i) => (i.slug === slug && i.variant === variant ? { ...i, qty } : i)));
  };

  const removeItem = (slug, variant) => setItems((prev) => prev.filter((i) => !(i.slug === slug && i.variant === variant)));
  const clear = () => setItems([]);

  const removePurchased = useCallback((orderId, purchased) => {
    let processed = [];
    try { processed = JSON.parse(localStorage.getItem('doctornoon-confirmed-cart-orders') || '[]'); } catch {}
    if (processed.includes(orderId)) return;
    setItems(current => current.map(item => {
      const paid = purchased.find(line => line.slug === item.slug && (line.variant || null) === (item.variant || null));
      return paid ? { ...item, qty: Math.max(0, item.qty - paid.qty) } : item;
    }).filter(item => item.qty > 0));
    try { localStorage.setItem('doctornoon-confirmed-cart-orders', JSON.stringify([...processed, orderId].slice(-100))); } catch {}
  }, []);

  const detailedItems = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((p) => p.slug === item.slug);
          if (product) {
            if (product.inStock === false) return null;
            let price = product.price;
            if (item.variant && product.adeniumOptions && product.adeniumOptions[item.variant]) {
              price = product.adeniumOptions[item.variant];
            }
            return { ...product, qty: item.qty, variant: item.variant, price };
          }
          if (item.snapshot) {
            return {
              id: item.slug,
              slug: item.slug,
              ...item.snapshot,
              qty: item.qty,
              variant: item.variant,
              isPreviewOnly: true,
            };
          }
          return null;
        })
        .filter(Boolean),
    [items, products]
  );

  return (
    <CartContext.Provider value={{ items: detailedItems, addItem, showCartAfterAdd, updateQty, removeItem, clear, removePurchased, refreshProducts, products, productsLoading, productsError, isSidebarOpen, setIsSidebarOpen, isMenuOpen, setIsMenuOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
