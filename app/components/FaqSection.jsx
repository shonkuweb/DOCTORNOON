"use client";

import { useState } from "react";
import styles from "./FaqSection.module.css";

const FAQ_ITEMS = [
  {
    q: "Is Doctor Noon a toothpaste replacement, or a targeted problem care treatment?",
    a: "Doctor Noon is a targeted clinical Ayurvedic treatment engineered for specific oral health problems—like bleeding gums, severe sensitivity, tobacco stains, pyorrhea, and loose teeth. It is NOT a substitute or generic replacement for regular toothpaste. You can use it as your dedicated therapeutic treatment (massaging teeth and gums for 2 minutes morning or night) alongside your regular oral hygiene routine.",
  },
  {
    q: "Can I use Doctor Noon alongside my regular toothpaste?",
    a: "Absolutely. Many people brush with their usual toothpaste for basic hygiene, and use Doctor Noon once or twice daily (or before bed) to target and heal stubborn gum bleeding, inflammation, sensitivity, or stains.",
  },
  {
    q: "Is it safe to use Doctor Noon Dant Manjan every day?",
    a: "Yes, 100% safe. Doctor Noon is ultra-finely stone-milled. It contains zero harsh silica sand, so it cleans teeth and heals gums without scratching or damaging your tooth enamel.",
  },
  {
    q: "What is the best way to use it?",
    a: "Take a small pinch (about 1 gram) on a wet soft toothbrush or your clean fingertip. Gently massage your teeth and gums for 2 minutes, then rinse your mouth thoroughly with water.",
  },
  {
    q: "Which formula should I buy for my problem?",
    a: "Choose Neem Shakti if you use tobacco/gutkha or suffer from bad breath. Choose Haldi Shakti if you have bleeding gums or toothache. Choose Laung Shakti for yellow stains and sensitivity to hot/cold water.",
  },
  {
    q: "How long does one 100g glass bottle last?",
    a: "One 100g bottle lasts 2 to 2.5 months (60 to 75 days) for one person when used twice daily.",
  },
  {
    q: "Can seniors, children, or people with braces and dentures use Doctor Noon?",
    a: "Yes. Because Doctor Noon contains zero harsh chemical sulfates (SLS) and zero coarse silica sand, it is gentle for seniors and older children. For denture wearers or braces, gently massaging gums with a clean fingertip soothes tissue inflammation without scratching dental work.",
  },
  {
    q: "How does dry Dant Manjan clean without synthetic foaming bubbles?",
    a: "Chemical foam from SLS detergents is merely cosmetic—it does not actually heal gums or kill anaerobic bacteria. Doctor Noon relies on active phytochemicals, astringent tannins from Babool Bark, and mineral rock salt that dissolve plaque and tighten gum pockets naturally.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-section-title">
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>FREQUENTLY ASKED QUESTIONS</span>
          <h2 id="faq-section-title" className={styles.title}>
            Frequently Asked Clinical Questions
          </h2>
          <p className={styles.subtitle}>
            Everything you need to know about using dry Ayurvedic tooth powder.
          </p>
        </div>

        <div className={styles.list}>
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`${styles.item} ${isOpen ? styles.itemOpen : ""}`}
              >
                <button
                  type="button"
                  className={styles.trigger}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                >
                  <span className={styles.question}>{item.q}</span>
                  <span className={styles.plus} aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div id={`faq-panel-${idx}`} className={styles.answer}>
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
