"use client";

import { useEffect, useState } from "react";
import { FiCheck, FiPlus, FiTag, FiTrash2 } from "react-icons/fi";
import styles from "./CategoriesPanel.module.css";

export default function BrandSettingsEditor({ onSavingChange }) {
  const [brands, setBrands] = useState(null);
  const [newBrand, setNewBrand] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    setError("");
    try {
      const res = await fetch("/api/store-settings/brands", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load brand options.");
      setBrands(Array.isArray(data.brands) ? data.brands : []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    onSavingChange?.(saving);
  }, [saving, onSavingChange]);

  const persist = async (nextBrands, successMessage = "Brand list saved.") => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/store-settings/brands", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brands: nextBrands }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to save brands.");
      setBrands(Array.isArray(data.brands) ? data.brands : []);
      setNotice(successMessage);
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("store-settings");
        channel.postMessage("brands-updated");
        channel.close();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const addBrand = async (event) => {
    event?.preventDefault();
    const clean = newBrand.trim();
    if (!clean || !brands) return;
    if (brands.some((b) => b.toLowerCase() === clean.toLowerCase())) {
      setError(`"${clean}" already exists.`);
      return;
    }
    const next = [...brands, clean];
    setNewBrand("");
    await persist(next, `Added brand "${clean}".`);
  };

  const removeBrand = async (brandToRemove) => {
    if (!brands) return;
    const next = brands.filter((b) => b !== brandToRemove);
    await persist(next, `Removed brand "${brandToRemove}".`);
  };

  if (brands === null) {
    return (
      <div className={styles.empty}>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button type="button" className={styles.secondary} onClick={load}>
              Try again
            </button>
          </>
        ) : (
          <p role="status">Loading brand options…</p>
        )}
      </div>
    );
  }

  return (
    <div className={styles.workspace}>
      <p className={styles.hint}>
        Add product brand names here so admins can pick them from a dropdown in the Inventory form. Assigned brands are highlighted beside the product name on product detail pages.
      </p>

      <form onSubmit={addBrand} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          type="text"
          className={styles.nameInput}
          style={{ marginBottom: 0, flex: 1 }}
          placeholder="e.g. Doctor Noon Signature, Hybrid Thai, AgroGold"
          maxLength={80}
          disabled={saving}
          value={newBrand}
          onChange={(e) => setNewBrand(e.target.value)}
        />
        <button
          type="submit"
          className={styles.primary}
          style={{ whiteSpace: "nowrap" }}
          disabled={saving || !newBrand.trim()}
        >
          <FiPlus aria-hidden="true" /> Add Brand
        </button>
      </form>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className={styles.success} role="status">
          <FiCheck aria-hidden="true" />
          {notice}
        </p>
      )}

      {brands.length > 0 ? (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {brands.map((brand) => (
            <li
              key={brand}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "10px 14px",
                background: "#fff",
                border: "1px solid #efe9dc",
                borderRadius: 10,
                fontSize: 14,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600, color: "#18381b" }}>
                <FiTag aria-hidden="true" style={{ color: "#18381b" }} />
                {brand}
              </span>
              <button
                type="button"
                onClick={() => removeBrand(brand)}
                disabled={saving}
                aria-label={`Remove ${brand}`}
                title="Remove brand"
                style={{
                  background: "transparent",
                  border: 0,
                  color: "#c93b3b",
                  cursor: "pointer",
                  display: "inline-flex",
                  padding: 4,
                }}
              >
                <FiTrash2 aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>No brand names configured yet. Add your first brand above.</p>
        </div>
      )}
    </div>
  );
}
