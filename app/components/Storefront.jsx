"use client";

import { useEffect } from "react";
import CategoryCatalog from "./CategoryCatalog";
import HeroBanner from "./HeroBanner";
import FormulaShowcase from "./FormulaShowcase";
import CustomerReviews from "./CustomerReviews";
import FaqSection from "./FaqSection";
import { useStoreSearch } from "./StoreShell";
import { useCategoryCatalog } from "../hooks/useCategories";
import { useCart } from "../context/CartContext";

export default function Storefront({
  categorySlug = null,
  initialHeroSettings = null,
  initialCategories = null,
  initialProducts = null,
}) {
  const { searchQuery, setSearchQuery } = useStoreSearch();
  const { categories, loading, error } = useCategoryCatalog(initialCategories);
  const { products, productsLoading, productsError } = useCart();

  useEffect(() => {
    if (categorySlug) setSearchQuery("");
  }, [categorySlug, setSearchQuery]);

  const hasInitialProducts = Array.isArray(initialProducts);
  const displayProducts = !productsLoading ? products : (hasInitialProducts ? initialProducts : products);
  const showProductsLoading = (productsLoading && !hasInitialProducts) || (loading && !Array.isArray(initialCategories));

  return (
    <main className="dn-main">
      {!categorySlug && !searchQuery && (
        <>
          <HeroBanner initialHeroSettings={initialHeroSettings} />
          <FormulaShowcase initialCategories={initialCategories} />
        </>
      )}
      <CategoryCatalog
        categories={categories}
        products={displayProducts}
        loading={showProductsLoading}
        error={productsError || error}
        categorySlug={categorySlug}
        searchQuery={searchQuery}
        showShopBy={false}
      />
      {!categorySlug && (
        <>
          <CustomerReviews />
          <FaqSection />
        </>
      )}
    </main>
  );
}
