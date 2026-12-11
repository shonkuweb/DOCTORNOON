"use client";

import Link from "next/link";
import { useCategoryCatalog } from "../hooks/useCategories";
import { LeafIcon } from "./AyurvedicIcons";
import styles from "./FormulaShowcase.module.css";

export default function FormulaShowcase({ initialCategories = null }) {
  const { categories, loading } = useCategoryCatalog(initialCategories);

  const visibleAll = categories.filter((c) => c.isVisible !== false);
  const topLevel = visibleAll.filter((c) => !c.parentId);
  const displayCategories = topLevel.length > 0 ? topLevel : visibleAll;

  return (
    <div className={styles.wrapper}>
      <section className={styles.benefitsSection} aria-labelledby="our-collection-heading">
        <div className={styles.sectionHeader}>
          <h2 id="our-collection-heading" className={styles.sectionTitle}>
            Our Collection
          </h2>
        </div>

        {loading ? (
          <p className={styles.statusText} role="status">Loading collection…</p>
        ) : displayCategories.length === 0 ? (
          <p className={styles.statusText}>No categories configured yet.</p>
        ) : (
          <div className={styles.benefitsGrid}>
            {displayCategories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className={styles.categoryItem}
              >
                <span className={styles.squareBox}>
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className={styles.catImage}
                      loading="eager"
                      decoding="async"
                    />
                  ) : (
                    <LeafIcon size={26} />
                  )}
                </span>
                <span className={styles.benefitLabel}>{category.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
