import Link from "next/link";
import { business } from "../../lib/business.mjs";
import styles from "./PolicyPage.module.css";

const policyLinks = [
  { href: "/shipping-policy", label: "Shipping & Delivery Policy" },
  { href: "/refund-policy", label: "Cancellation & Refund Policy" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/contact", label: "Contact Us" },
];

export default function PolicyPage({ title, eyebrow = "Store Policy", updatedAt = "December 2026", currentPath, children }) {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>{title}</span>
        </nav>

        <article className={styles.card}>
          <header className={styles.header}>
            <span className={styles.eyebrow}>{eyebrow}</span>
            <h1>{title}</h1>
            <p className={styles.meta}>
              Operated by <strong>{business.name}</strong> · Last updated: {updatedAt}
            </p>
          </header>

          <div className={styles.body}>{children}</div>

          <footer className={styles.policyNav} aria-label="Store policies navigation">
            <div className={styles.policyNavLinks}>
              {policyLinks
                .filter((item) => item.href !== currentPath)
                .map((item) => (
                  <Link key={item.href} href={item.href}>
                    {item.label}
                  </Link>
                ))}
            </div>
          </footer>
        </article>
      </div>
    </main>
  );
}
