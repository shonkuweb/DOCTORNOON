"use client";

import { useState } from "react";
import Link from "next/link";
import { business, whatsappUrl } from "../../lib/business.mjs";
import {
  FiArrowRight,
  FiFileText,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShoppingBag,
} from "react-icons/fi";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from "react-icons/fa";
import BusinessLogo from "./BusinessLogo";
import { LeafIcon, ShieldCheckBadgeIcon, TruckBadgeIcon } from "./AyurvedicIcons";

export default function SiteFooter() {
  const [subscribedEmail, setSubscribedEmail] = useState("");

  const subscribe = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") || "").trim();
    if (!email) return;
    setSubscribedEmail(email);
    form.reset();
    window.open(
      whatsappUrl(`Hello ${business.name}! Please subscribe me (${email}) for Ayurvedic oral care updates and offers.`),
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <footer className="dn-footer">
      <div className="dn-footer-inner">
        {/* Brand & Newsletter */}
        <div className="dn-footer-brand-top">
          <Link href="/" className="dn-footer-emblem-link" aria-label={`${business.name} home`}>
            <BusinessLogo className="dn-footer-emblem-img" />
            <div className="dn-footer-wordmark">
              <strong>
                DOCTOR NOON<sup>®</sup>
              </strong>
              <div className="dn-footer-subline">
                <span aria-hidden="true" />
                <small>POWER OF AYURVEDA</small>
                <span aria-hidden="true" />
              </div>
            </div>
          </Link>

          <h2 className="dn-footer-headline">
            Natural Care for Your Daily <em>Wellness</em>
          </h2>

          <form className="dn-footer-newsletter" onSubmit={subscribe}>
            <span className="dn-newsletter-icon">
              <FiMail aria-hidden="true" />
            </span>
            <input
              type="email"
              name="email"
              placeholder="Enter your email for offers & updates"
              aria-label="Email for offers and updates"
              required
            />
            <button type="submit">
              <span>Subscribe</span>
              <FiArrowRight aria-hidden="true" />
            </button>
          </form>
          {subscribedEmail && (
            <p className="dn-newsletter-note" role="status">
              Subscribed {subscribedEmail} — check WhatsApp to confirm updates.
            </p>
          )}
        </div>

        {/* Clean 3-Column Navigation & Contact */}
        <div className="dn-footer-columns dn-footer-columns-3">
          <nav className="dn-footer-col" aria-label="Explore links">
            <h3>
              <FiShoppingBag aria-hidden="true" />
              <span>Explore</span>
            </h3>
            <ul>
              <li><Link href="/collection">All Products</Link></li>
              <li><Link href="/track-order">Track Order</Link></li>
              <li><Link href="/blog">Blogs</Link></li>
              <li><Link href="/#faq">FAQs</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
            </ul>
          </nav>

          <nav className="dn-footer-col" aria-label="Policy links">
            <h3>
              <FiFileText aria-hidden="true" />
              <span>Policies</span>
            </h3>
            <ul>
              <li><Link href="/privacy-policy">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions">Terms &amp; Conditions</Link></li>
              <li><Link href="/shipping-policy">Shipping &amp; COD Policy</Link></li>
              <li><Link href="/refund-policy">Refund Policy</Link></li>
            </ul>
          </nav>

          <section className="dn-footer-col" aria-labelledby="footer-contact-title">
            <h3 id="footer-contact-title">
              <FiPhone aria-hidden="true" />
              <span>Contact</span>
            </h3>
            <div className="dn-footer-contact-list">
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
                <FaWhatsapp aria-hidden="true" />
                <span>{business.phoneDisplay}</span>
              </a>
              <a href={`mailto:${business.email}`}>
                <FiMail aria-hidden="true" />
                <span>{business.email}</span>
              </a>
              <p>
                <FiMapPin aria-hidden="true" />
                <span>{business.registeredOffice}</span>
              </p>
            </div>
            <div className="dn-footer-socials" aria-label="Social media links">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><FaYoutube /></a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebookF /></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
            </div>
          </section>
        </div>

        {/* Trust Badges */}
        <div className="dn-footer-trust">
          <div className="dn-trust-item">
            <LeafIcon size={20} />
            <span>Ayush Certified</span>
          </div>
          <span className="dn-trust-sep" aria-hidden="true" />
          <div className="dn-trust-item">
            <TruckBadgeIcon size={21} />
            <span>Free Delivery &amp; COD</span>
          </div>
          <span className="dn-trust-sep" aria-hidden="true" />
          <div className="dn-trust-item">
            <ShieldCheckBadgeIcon size={20} />
            <span>100% Ayurvedic</span>
          </div>
        </div>

        {/* Minimal Regulatory & Grievance Line */}
        <div className="dn-footer-legal-meta">
          <p>
            <strong>{business.legalEntity}</strong> · GSTIN: {business.gstin} · Manufactured by: {business.manufacturer}
          </p>
          <p>
            Consumer Grievance &amp; Nodal Officer: {business.grievanceOfficer} · <a href={`mailto:${business.email}`}>{business.email}</a> · Helpline: <a href={`tel:${business.phone}`}>{business.phoneDisplay}</a>
          </p>
        </div>
      </div>

      <div className="dn-footer-bottom-wrap">
        <svg className="dn-footer-wave" viewBox="0 0 1200 72" preserveAspectRatio="none" aria-hidden="true">
          <path
            fill="#18381b"
            d="M0 36 C160 68, 340 4, 600 28 C840 50, 1020 12, 1200 32 L1200 72 L0 72 Z"
          />
        </svg>

        <div className="dn-footer-bottom-bar">
          <p>© {new Date().getFullYear()} {business.name}. All Rights Reserved.</p>
          <div className="dn-footer-policy-links">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <span aria-hidden="true">|</span>
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
            <span aria-hidden="true">|</span>
            <Link href="/refund-policy">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
