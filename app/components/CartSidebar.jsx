"use client";

import Link from "next/link";
import { FiArrowLeft, FiArrowRight, FiMinus, FiPlus, FiShoppingBag, FiShoppingCart, FiTrash2 } from "react-icons/fi";
import { useCart } from "../context/CartContext";
import { useStoreSettings } from "../context/StoreSettingsContext";
import { calculateDiscount } from "../../lib/discounts.mjs";
import { LeafIcon, ShieldCheckBadgeIcon, TruckBadgeIcon } from "./AyurvedicIcons";

export default function CartSidebar() {
  const { items: cartItems, updateQty, removeItem, isSidebarOpen, setIsSidebarOpen } = useCart();
  const { deliverySettings, offersSettings } = useStoreSettings();

  const toAmount = (value) => {
    const match = String(value).replace(/,/g, "").match(/\d+(?:\.\d+)?/);
    return match ? parseFloat(match[0]) : 0;
  };

  const itemCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cartItems.reduce((sum, i) => sum + toAmount(i.price) * i.qty, 0);
  const threshold = deliverySettings?.freeDeliveryThreshold ?? 3999;
  const isFreeDelivery = threshold <= 0 || subtotal >= threshold || cartItems.every((i) => i.isPreviewOnly);

  const discountRule = offersSettings?.discountRule;
  const ruleDiscount = calculateDiscount(subtotal, discountRule);
  const mrpSavings = cartItems.reduce((sum, item) => {
    const oldVal = toAmount(item.oldPrice || 0);
    const priceVal = toAmount(item.price || 0);
    return oldVal > priceVal ? sum + (oldVal - priceVal) * item.qty : sum;
  }, 0);
  const estimatedTotal = Math.max(0, subtotal - ruleDiscount);

  return (
    <>
      {isSidebarOpen && (
        <button
          className="menu-overlay blur-overlay"
          aria-label="Close cart overlay"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      <aside className={`cart-sidebar-modern dn-cart-drawer ${isSidebarOpen ? "open" : ""}`} aria-label="Shopping Cart">
        <div className="dn-cart-top-strip">
          <span><LeafIcon size={13} /> AYUSH CERTIFIED</span>
          <span className="dn-cart-top-sep" aria-hidden="true">|</span>
          <span><TruckBadgeIcon size={14} /> Free Delivery &amp; COD</span>
        </div>

        <div className="dn-cart-header">
          <button
            type="button"
            className="dn-cart-back-btn"
            aria-label="Close cart"
            onClick={() => setIsSidebarOpen(false)}
          >
            <FiArrowLeft />
          </button>
          <div className="dn-cart-brand">
            <strong>DOCTOR NOON<sup>®</sup></strong>
            <small>POWER OF AYURVEDA</small>
          </div>
          <span className="dn-cart-header-spacer" aria-hidden="true" />
        </div>

        <div className="dn-cart-hero-title">
          <span className="dn-cart-bag-badge">
            <FiShoppingBag aria-hidden="true" />
          </span>
          <div>
            <h2>Your Cart</h2>
            <p>{itemCount} {itemCount === 1 ? "item" : "items"} in your cart</p>
          </div>
        </div>

        <div className="dn-cart-body">
          {cartItems.length === 0 ? (
            <div className="dn-empty-cart">
              <div className="dn-empty-cart-icon">
                <FiShoppingBag />
              </div>
              <h3>Your cart is empty</h3>
              <p>Explore our Ayurvedic products and add your favorites.</p>
              <Link
                href="/collection"
                className="dn-cart-checkout-btn"
                onClick={() => setIsSidebarOpen(false)}
              >
                <span>Browse Products</span>
                <FiArrowRight />
              </Link>
            </div>
          ) : (
            <>
              <div className="dn-cart-items-list">
                {cartItems.map((item) => {
                  const unitPrice = toAmount(item.price);
                  const oldPrice = toAmount(item.oldPrice || 0);
                  const discount = oldPrice > unitPrice ? Math.round(((oldPrice - unitPrice) / oldPrice) * 100) : 0;
                  return (
                    <article className="dn-cart-item-card" key={`${item.slug}-${item.variant || "base"}`}>
                      {item.image ? (
                        <img src={item.image} alt={item.title} className="dn-cart-item-thumb" />
                      ) : (
                        <div className="dn-cart-item-thumb dn-cart-item-thumb-empty">
                          <LeafIcon size={22} />
                        </div>
                      )}
                      <div className="dn-cart-item-info">
                        <div className="dn-cart-item-head">
                          <div>
                            <p className="dn-cart-item-title">{item.title}</p>
                            <span className="dn-cart-item-sub">
                              {item.variant ? `Variant: ${item.variant}` : item.subtitle || "Ayurvedic Product"}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="dn-cart-remove-btn"
                            aria-label={`Remove ${item.title} from cart`}
                            onClick={() => removeItem(item.slug, item.variant)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>

                        <div className="dn-cart-item-price-row">
                          <strong>₹{unitPrice.toLocaleString("en-IN")}</strong>
                          {oldPrice > unitPrice && <del>₹{oldPrice.toLocaleString("en-IN")}</del>}
                          {discount > 0 && <span className="dn-cart-off-badge">{discount}% OFF</span>}
                        </div>

                        <div className="dn-cart-qty-pill" aria-label="Item quantity controls">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQty(item.slug, item.variant, item.qty - 1)}
                          >
                            <FiMinus />
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateQty(item.slug, item.variant, item.qty + 1)}
                          >
                            <FiPlus />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="dn-cart-summary-card">
                <div className="dn-cart-summary-row">
                  <span>Item Total ({itemCount})</span>
                  <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
                </div>
                {(ruleDiscount > 0 || mrpSavings > 0) && (
                  <div className="dn-cart-summary-row dn-cart-discount-row">
                    <span>{ruleDiscount > 0 ? "Discount" : "MRP Savings"}</span>
                    <strong>- ₹{(ruleDiscount > 0 ? ruleDiscount : mrpSavings).toLocaleString("en-IN")}</strong>
                  </div>
                )}
                <div className="dn-cart-summary-row dn-cart-delivery-row">
                  <span>Delivery</span>
                  <strong>{isFreeDelivery ? "Free" : "At checkout"}</strong>
                </div>
                <div className="dn-cart-total-highlight">
                  <span>Total Payable</span>
                  <strong>₹{estimatedTotal.toLocaleString("en-IN")}</strong>
                </div>
              </div>

              <div className="dn-cart-trust-strip">
                <div>
                  <LeafIcon size={20} />
                  <span>Ayush<br />Certified</span>
                </div>
                <div>
                  <TruckBadgeIcon size={20} />
                  <span>Free Delivery<br />&amp; COD</span>
                </div>
                <div>
                  <ShieldCheckBadgeIcon size={20} />
                  <span>100%<br />Ayurvedic</span>
                </div>
              </div>
            </>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="dn-cart-footer">
            <Link
              href="/checkout"
              className="dn-cart-checkout-btn"
              onClick={() => setIsSidebarOpen(false)}
            >
              <FiShoppingCart aria-hidden="true" />
              <span>Proceed to Checkout</span>
              <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
