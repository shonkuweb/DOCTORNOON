"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiPlay, FiVideo, FiX } from "react-icons/fi";
import { FaStar } from "react-icons/fa";
import { parseVideoUrl } from "../../lib/video-section.mjs";
import { InstagramColorIcon, LeafIcon } from "./AyurvedicIcons";
import styles from "./CustomerReviews.module.css";

const PLACEHOLDER_SLOTS = [
  { id: "placeholder-1", label: "Video Placeholder 01", tone: "sage", isPlaceholder: true },
  { id: "placeholder-2", label: "Video Placeholder 02", tone: "forest", isPlaceholder: true },
  { id: "placeholder-3", label: "Video Placeholder 03", tone: "sand", isPlaceholder: true },
];

function ReviewCard({ item, onSelect, ariaHidden = false }) {
  const [posterError, setPosterError] = useState(false);

  let source = null;
  if (!item.isPlaceholder && item.url) {
    try {
      source = parseVideoUrl(item.url);
    } catch {}
  }

  const poster =
    !item.isPlaceholder && !posterError
      ? item.posterUrl ||
        (source?.provider === "youtube"
          ? `https://i.ytimg.com/vi/${source.videoId}/hqdefault.jpg`
          : item.product?.image || "")
      : "";

  const toneClass = item.tone ? styles[`tone_${item.tone}`] : styles.tone_forest;

  return (
    <article
      className={`${styles.card} ${toneClass}`}
      aria-hidden={ariaHidden || undefined}
    >
      {poster ? (
        <>
          <img
            src={poster}
            alt={item.title || "Customer video review"}
            className={styles.cardImage}
            loading="lazy"
            onError={() => setPosterError(true)}
          />
          <div className={styles.cardScrim} aria-hidden="true" />
        </>
      ) : (
        <div className={styles.placeholderPattern} aria-hidden="true" />
      )}

      {item.duration && <span className={styles.durationPill}>{item.duration}</span>}

      <div className={styles.placeholderCenter}>
        <button
          type="button"
          className={styles.playBtn}
          tabIndex={ariaHidden ? -1 : 0}
          aria-label={item.isPlaceholder ? `Preview ${item.label}` : `Play ${item.title}`}
          onClick={() => onSelect({ ...item, source })}
        >
          <FiPlay aria-hidden="true" />
        </button>
        {item.isPlaceholder && (
          <span className={styles.placeholderTag}>
            <FiVideo aria-hidden="true" />
            <span>{item.label}</span>
          </span>
        )}
      </div>

      {item.instaUsername && (
        <div className={styles.handlePill}>
          <InstagramColorIcon size={17} />
          <span>{item.instaUsername}</span>
        </div>
      )}
    </article>
  );
}

export default function CustomerReviews() {
  const [settings, setSettings] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    let active = true;
    let controller;
    const refresh = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const res = await fetch("/api/store-settings/videos", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Unavailable");
        const data = await res.json();
        if (active) setSettings(data);
      } catch (err) {
        if (active && err.name !== "AbortError") setSettings(null);
      }
    };
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("store-settings") : null;
    if (channel) channel.onmessage = refresh;
    return () => {
      active = false;
      controller?.abort();
      channel?.close();
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedItem) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedItem]);

  const configuredVideos =
    settings?.enabled && Array.isArray(settings.videos) && settings.videos.length > 0
      ? settings.videos
      : null;

  const baseItems = configuredVideos || PLACEHOLDER_SLOTS;
  // Repeat so each half-track comfortably exceeds ultra-wide desktop viewports
  const MIN_CARDS_PER_GROUP = 12;
  const repeatCount = Math.max(1, Math.ceil(MIN_CARDS_PER_GROUP / baseItems.length));
  const trackItems = Array.from({ length: repeatCount }, () => baseItems).flat();
  const loopDurationSeconds = Math.max(32, trackItems.length * 4);

  return (
    <section className={styles.section} aria-labelledby="customer-reviews-title">
      <div className={styles.header}>
        <LeafIcon size={24} className={styles.topLeaf} />
        <div className={styles.eyebrowRow}>
          <span aria-hidden="true" />
          <p>REAL REVIEWS</p>
          <span aria-hidden="true" />
        </div>
        <h2 id="customer-reviews-title" className={styles.title}>
          Loved by
          <br />
          Real Customers
        </h2>
        <span className={styles.verifiedPill}>
          <FaStar aria-hidden="true" />
          <span>Verified Users</span>
        </span>
      </div>

      <div className={styles.marqueeViewport} aria-label="Customer video reviews">
        <div
          className={styles.marqueeTrack}
          style={{ animationDuration: `${loopDurationSeconds}s` }}
        >
          <div className={styles.marqueeGroup}>
            {trackItems.map((item, idx) => (
              <ReviewCard key={`a-${item.id}-${idx}`} item={item} onSelect={setSelectedItem} />
            ))}
          </div>
          <div className={styles.marqueeGroup} aria-hidden="true">
            {trackItems.map((item, idx) => (
              <ReviewCard key={`b-${item.id}-${idx}`} item={item} onSelect={setSelectedItem} ariaHidden />
            ))}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.reviewModal}
        aria-labelledby="review-modal-title"
        onCancel={(e) => {
          e.preventDefault();
          setSelectedItem(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelectedItem(null);
        }}
      >
        {selectedItem && (
          <div className={styles.modalCard}>
            <button
              type="button"
              className={styles.modalClose}
              aria-label="Close video"
              onClick={() => setSelectedItem(null)}
            >
              <FiX />
            </button>

            {selectedItem.isPlaceholder ? (
              <>
                <div className={styles.modalPlaceholderBox}>
                  <FiVideo className={styles.modalVideoIcon} aria-hidden="true" />
                </div>
                <div className={styles.modalBody}>
                  <span className={styles.modalVerified}>Placeholder Slot</span>
                  <h3 id="review-modal-title">{selectedItem.label}</h3>
                  <p>
                    Configure your customer review videos and Instagram usernames in Admin → Store Settings → Video Section.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className={styles.modalVideoStage}>
                  {selectedItem.source?.provider === "youtube" ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${selectedItem.source.videoId}?autoplay=1&rel=0`}
                      title={selectedItem.title}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : selectedItem.source?.provider === "file" ? (
                    <video src={selectedItem.source.url} controls autoPlay playsInline />
                  ) : null}
                </div>
                <div className={styles.modalBody}>
                  {selectedItem.instaUsername && (
                    <span className={styles.modalInstaRow}>
                      <InstagramColorIcon size={15} />
                      <span>{selectedItem.instaUsername}</span>
                    </span>
                  )}
                  <h3 id="review-modal-title">{selectedItem.title}</h3>
                  {selectedItem.product && (
                    <Link
                      href={`/product/${selectedItem.product.slug}`}
                      className={styles.modalProductLink}
                      onClick={() => setSelectedItem(null)}
                    >
                      View {selectedItem.product.title} →
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
