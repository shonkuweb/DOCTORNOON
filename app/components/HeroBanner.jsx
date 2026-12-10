"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FiArrowRight } from "react-icons/fi";
import { HERO_SLIDES } from "../../lib/doctornoon-catalog.mjs";
import { useStoreSettings } from "../context/StoreSettingsContext";
import styles from "./HeroBanner.module.css";

export default function HeroBanner() {
  const router = useRouter();
  const { heroSettings } = useStoreSettings();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const adminDesktop = (heroSettings?.desktopHeroImages || heroSettings?.heroImages || []).filter(Boolean);
  const adminMobile = (heroSettings?.mobileHeroImages || []).filter(Boolean);
  const slides = HERO_SLIDES.map((slide, idx) => ({
    ...slide,
    desktopImage: adminDesktop[idx] || slide.image,
    mobileImage: adminMobile[idx] || adminDesktop[idx] || slide.image,
  }));

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((curr) => (curr + 1) % slides.length);
    }, 5200);
    return () => clearInterval(timerRef.current);
  }, [slides.length, isPaused]);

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

  const handleCtaClick = (slide) => {
    if (slide.productSlug) {
      const shopEl = document.getElementById("shop");
      if (shopEl) {
        shopEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    router.push("/collection");
  };

  return (
    <section
      className={styles.heroWrap}
      aria-label="Doctor Noon Featured Oral Detox"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className={styles.stage}>
        <div
          className={styles.track}
          style={{ transform: `translate3d(-${currentIndex * 100}%, 0, 0)` }}
        >
          {slides.map((slide, idx) => {
            const isActive = idx === currentIndex;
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
                    alt={`${slide.headline.join(" ")} — Doctor Noon`}
                    className={styles.bgImage}
                    loading={idx === 0 ? "eager" : "lazy"}
                  />
                </picture>
                <div className={styles.scrim} aria-hidden="true" />
                <div className={styles.content}>
                  <h1 className={styles.title}>
                    {slide.headline[0]}
                    <br />
                    {slide.headline[1]}
                  </h1>
                  <span className={styles.goldBar} aria-hidden="true" />
                  <button
                    type="button"
                    className={styles.cta}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => handleCtaClick(slide)}
                  >
                    <span>{slide.cta}</span>
                    <FiArrowRight aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className={styles.dots} role="tablist" aria-label="Hero slides">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === currentIndex}
            aria-label={`View slide ${idx + 1}: ${slide.headline.join(" ")}`}
            className={`${styles.dot} ${idx === currentIndex ? styles.dotActive : ""}`}
            onClick={() => setCurrentIndex(idx)}
          />
        ))}
      </div>
    </section>
  );
}
