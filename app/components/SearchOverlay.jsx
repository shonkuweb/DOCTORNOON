"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiSearch, FiShoppingCart, FiX } from "react-icons/fi";
import { productMatchesQuery } from "../../lib/product-search.mjs";
import { useCart } from "../context/CartContext";
import { LeafIcon } from "./AyurvedicIcons";
import styles from "./SearchOverlay.module.css";

export default function SearchOverlay({
  isOpen,
  onClose,
  query,
  setQuery,
  categories = [],
}) {
  const { products, addItem, showCartAfterAdd } = useCart();
  const [activeTab, setActiveTab] = useState("all");
  const [panelTop, setPanelTop] = useState(null);
  const inputRef = useRef(null);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const updateTop = () => {
      const desktopHeader = document.querySelector("header.dn-desktop-header");
      const mobileHeader = document.querySelector("header.dn-header");
      const activeHeader =
        desktopHeader && desktopHeader.offsetHeight > 0 ? desktopHeader : mobileHeader;
      if (activeHeader) {
        const rect = activeHeader.getBoundingClientRect();
        setPanelTop(Math.max(0, Math.floor(rect.bottom)));
      }
    };
    updateTop();
    window.addEventListener("scroll", updateTop, { passive: true });
    window.addEventListener("resize", updateTop);
    return () => {
      window.removeEventListener("scroll", updateTop);
      window.removeEventListener("resize", updateTop);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const normalizedQuery = query.trim().toLowerCase();

  const mergedProducts = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    if (!normalizedQuery) return list;
    return list.filter((p) => productMatchesQuery(p, normalizedQuery));
  }, [products, normalizedQuery]);

  const matchedCategories = useMemo(() => {
    const dbVisible = (Array.isArray(categories) ? categories : []).filter(
      (c) => c.isVisible !== false
    );
    const list = dbVisible.map((c) => ({
      label: c.name,
      slug: c.slug,
      icon: LeafIcon,
      query: c.name,
    }));
    if (!normalizedQuery) return list;
    return list.filter((c) => c.label.toLowerCase().includes(normalizedQuery));
  }, [categories, normalizedQuery]);

  if (!isOpen) return null;

  const totalCount = mergedProducts.length + matchedCategories.length;

  const handleQuickAdd = (item) => {
    addItem(item.slug, 1, null, item);
    onClose();
    showCartAfterAdd();
  };

  return (
    <>
      <button
        type="button"
        className={styles.backdrop}
        style={panelTop !== null ? { top: `${panelTop}px` } : undefined}
        aria-label="Close search overlay"
        onClick={onClose}
      />
      <section
        className={styles.panel}
        style={
          panelTop !== null
            ? { top: `${panelTop}px`, maxHeight: `calc(100vh - ${panelTop}px)` }
            : undefined
        }
        role="dialog"
        aria-label="Search store"
      >
        <div className={styles.inner}>
          <div className={styles.inputRow}>
            <FiSearch className={styles.searchIcon} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products and categories..."
              aria-label="Search Doctor Noon products and categories"
              className={styles.input}
            />
            {query ? (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <FiX aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={onClose}
                aria-label="Close search"
              >
                <FiX aria-hidden="true" />
              </button>
            )}
          </div>

          <div className={styles.filterTabs} role="tablist" aria-label="Search result filters">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "all"}
              className={`${styles.tabPill} ${activeTab === "all" ? styles.tabPillActive : ""}`}
              onClick={() => setActiveTab("all")}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "products"}
              className={`${styles.tabPill} ${activeTab === "products" ? styles.tabPillActive : ""}`}
              onClick={() => setActiveTab("products")}
            >
              Products ({mergedProducts.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "categories"}
              className={`${styles.tabPill} ${activeTab === "categories" ? styles.tabPillActive : ""}`}
              onClick={() => setActiveTab("categories")}
            >
              Categories ({matchedCategories.length})
            </button>
          </div>

          {(activeTab === "all" || activeTab === "products") && (
            <div className={styles.group}>
              <div className={styles.groupHeader}>
                <h3>Products</h3>
                <Link href="/collection" className={styles.viewAll} onClick={onClose}>
                  <span>View All</span>
                  <FiArrowRight aria-hidden="true" />
                </Link>
              </div>
              {mergedProducts.length === 0 ? (
                <p className={styles.empty}>
                  {normalizedQuery
                    ? `No products matched "${query}".`
                    : "No products available yet."}
                </p>
              ) : (
                <div className={styles.productList}>
                  {mergedProducts.slice(0, 5).map((item) => {
                    const price = Number(item.price || 0);
                    const oldPrice = Number(item.oldPrice || 0);
                    const discount = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
                    const href = item.slug ? `/product/${item.slug}` : "/collection";
                    return (
                      <div key={item.id || item.slug} className={styles.productRow}>
                        <Link
                          href={href}
                          className={styles.productMainBtn}
                          onClick={onClose}
                        >
                          {item.image ? (
                            <img src={item.image} alt={item.title} className={styles.thumb} />
                          ) : (
                            <span className={styles.thumbFallback}><LeafIcon size={20} /></span>
                          )}
                          <div className={styles.meta}>
                            <strong className={styles.productTitle}>{item.title}</strong>
                            <span className={styles.productSub}>
                              {item.scientificName || item.subtitle || item.category?.name || "Doctor Noon Product"}
                            </span>
                            <div className={styles.priceLine}>
                              <strong className={styles.price}>₹{price.toLocaleString("en-IN")}</strong>
                              {oldPrice > price && (
                                <del className={styles.oldPrice}>₹{oldPrice.toLocaleString("en-IN")}</del>
                              )}
                              {discount > 0 && <span className={styles.offPill}>{discount}% OFF</span>}
                            </div>
                          </div>
                        </Link>
                        <button
                          type="button"
                          className={styles.quickCartBtn}
                          aria-label={`Add ${item.title} to cart`}
                          onClick={() => handleQuickAdd(item)}
                        >
                          <FiShoppingCart aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {(activeTab === "all" || activeTab === "categories") && matchedCategories.length > 0 && (
            <div className={styles.group}>
              <div className={styles.groupHeader}>
                <h3>Categories</h3>
              </div>
              <div className={styles.chipsRow}>
                {matchedCategories.map((chip) => {
                  const Icon = chip.icon || LeafIcon;
                  return (
                    <Link
                      key={chip.slug || chip.label}
                      href={chip.slug ? `/category/${chip.slug}` : "/collection"}
                      className={styles.catChip}
                      onClick={onClose}
                    >
                      <Icon size={15} />
                      <span>{chip.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
