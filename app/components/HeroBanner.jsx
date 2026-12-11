"use client";

import { useEffect, useRef, useState } from "react";
import { useStoreSettings } from "../context/StoreSettingsContext";
import styles from "./HeroBanner.module.css";

export default function HeroBanner({ initialHeroSettings = null }) {
  const { heroSettings, loading: settingsLoading } = useStoreSettings();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const activeHero = !settingsLoading ? heroSettings : (initialHeroSettings || heroSettings);

  const rawDesktop = Array.isArray(activeHero?.desktopHeroImages) && activeHero.desktopHeroImages.length > 0
    ? activeHero.desktopHeroImages
    : (activeHero?.heroImages || []);
  const adminDesktop = rawDesktop.filter(Boolean);
  const adminMobile = (activeHero?.mobileHeroImages || []).filter(Boolean);
  const slideCount = Math.max(adminDesktop.length, adminMobile.length);

  const slides = Array.from({ length: slideCount }, (_, idx) => ({
    id: `hero-slide-${idx}`,
    desktopImage: adminDesktop[idx] || adminMobile[idx],
    mobileImage: adminMobile[idx] || adminDesktop[idx],
  }));

  const safeIndex = slides.length > 0 ? currentIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((curr) => (curr + 1) % slides.length);
    }, 5200);
    return () => clearInterval(timerRef.current);
  }, [slides.length, isPaused]);

  if (slides.length === 0) {
    return null;
  }

  const handleTouchStart = (e) => {
    setIsPaused(true);
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    setIsPaused(false);
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      setCurrentIndex((curr) =>
        diff > 0 ? (curr + 1) % slides.length : (curr - 1 + slides.length) % slides.length
      );
    }
    setTouchStartX(null);
  };

  return (
    <section
      className={styles.heroWrap}
      aria-label="Featured Store Banners"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className={styles.stage}>
        <div
          className={styles.track}
          style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
        >
          {slides.map((slide, idx) => {
            const isActive = idx === safeIndex;
            return (
              <article
                key={slide.id}
                className={`${styles.slide} ${isActive ? styles.slideActive : ""}`}
                aria-hidden={!isActive}
              >
                <picture>
                  <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
                  <img
                    src={slide.desktopImage}
                    alt={`Doctor Noon featured banner ${idx + 1}`}
                    className={styles.bgImage}
                    loading={idx === 0 ? "eager" : "lazy"}
                    fetchPriority={idx === 0 ? "high" : "low"}
                    decoding={idx === 0 ? "sync" : "async"}
                  />
                </picture>
              </article>
            );
          })}
        </div>
      </div>

      {slides.length > 1 && (
        <div className={styles.dots} role="tablist" aria-label="Hero slides">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === safeIndex}
              aria-label={`View banner ${idx + 1}`}
              className={`${styles.dot} ${idx === safeIndex ? styles.dotActive : ""}`}
              onClick={() => setCurrentIndex(idx)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
