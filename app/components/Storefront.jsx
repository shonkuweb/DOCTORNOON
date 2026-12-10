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

export default function Storefront({ categorySlug = null }) {
  const { searchQuery, setSearchQuery } = useStoreSearch();
  const { categories, loading, error } = useCategoryCatalog();
  const { products, productsLoading, productsError } = useCart();

  useEffect(() => {
    if (categorySlug) setSearchQuery("");
  }, [categorySlug, setSearchQuery]);

  return (
    <main className="dn-main">
      {!categorySlug && !searchQuery && (
        <>
          <HeroBanner />
          <FormulaShowcase />
        </>
      )}
      <CategoryCatalog
        categories={categories}
        products={products}
        loading={productsLoading || loading}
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
