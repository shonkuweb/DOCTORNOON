"use client";

import { useEffect, useState } from "react";
import { FiCheck, FiList, FiPlus, FiTrash2 } from "react-icons/fi";
import { HIGHLIGHT_FIELD_DEFS } from "../../../lib/highlight-settings.mjs";
import styles from "./CategoriesPanel.module.css";

export default function HighlightSettingsEditor({ onSavingChange }) {
  const [settings, setSettings] = useState(null);
  const [inputs, setInputs] = useState({
    replacementOptions: "",
    deliveryOptions: "",
    supportOptions: "",
    packagingOptions: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    setError("");
    try {
      const res = await fetch("/api/store-settings/highlights", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load highlight options.");
      setSettings(data);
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

  const persist = async (nextSettings, successMessage = "Highlight dropdown options saved.") => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/store-settings/highlights", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextSettings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to save highlight options.");
      setSettings(data);
      setNotice(successMessage);
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("store-settings");
        channel.postMessage("highlights-updated");
        channel.close();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const addOption = async (fieldKey) => {
    const val = (inputs[fieldKey] || "").trim();
    if (!val || !settings) return;
    const currentList = settings[fieldKey] || [];
    if (currentList.includes(val)) {
      setError(`"${val}" is already in the list.`);
      return;
    }
    const nextSettings = {
      ...settings,
      [fieldKey]: [...currentList, val],
    };
    setInputs((prev) => ({ ...prev, [fieldKey]: "" }));
    await persist(nextSettings, `Added "${val}" to dropdown options.`);
  };

  const removeOption = async (fieldKey, optionValue) => {
    if (!settings) return;
    const nextSettings = {
      ...settings,
      [fieldKey]: (settings[fieldKey] || []).filter((item) => item !== optionValue),
    };
    await persist(nextSettings, `Removed "${optionValue}".`);
  };

  if (!settings) {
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
          <p role="status">Loading product highlight options…</p>
        )}
      </div>
    );
  }

  return (
    <div className={styles.workspace}>
      <p className={styles.hint}>
        Pre-configure dropdown choices for <strong>Replacement</strong>, <strong>Delivery</strong>, <strong>Support / Guidance</strong>, and <strong>Packaging</strong> shown inside the Add/Edit Product form.
      </p>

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

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {HIGHLIGHT_FIELD_DEFS.map(({ key, label, placeholder }) => {
          const list = settings[key] || [];
          return (
            <section
              key={key}
              style={{
                border: "1px solid #efe9dc",
                borderRadius: 12,
                padding: 16,
                background: "#fafcfa",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <strong style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, color: "#18381b" }}>
                  <FiList aria-hidden="true" style={{ color: "#18381b" }} />
                  {label}
                </strong>
                <span style={{ fontSize: 11, color: "#666158" }}>
                  {list.length} {list.length === 1 ? "option" : "options"}
                </span>
              </div>

              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <input
                  type="text"
                  className={styles.nameInput}
                  style={{ marginBottom: 0, flex: 1 }}
                  placeholder={placeholder}
                  maxLength={500}
                  disabled={saving}
                  value={inputs[key] || ""}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [key]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addOption(key);
                    }
                  }}
                />
                <button
                  type="button"
                  className={styles.primary}
                  style={{ whiteSpace: "nowrap" }}
                  disabled={saving || !(inputs[key] || "").trim()}
                  onClick={() => addOption(key)}
                >
                  <FiPlus aria-hidden="true" /> Add
                </button>
              </div>

              {list.length > 0 ? (
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                  {list.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        padding: "8px 12px",
                        background: "#fff",
                        border: "1px solid #efe9dc",
                        borderRadius: 8,
                        fontSize: 13,
                      }}
                    >
                      <span style={{ color: "#18381b", overflowWrap: "anywhere" }}>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeOption(key, item)}
                        disabled={saving}
                        aria-label={`Remove ${item}`}
                        title="Remove option"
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
                <p style={{ margin: 0, fontSize: 12, color: "#666158", fontStyle: "italic" }}>
                  No options configured yet. Add one above.
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
