"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiCamera, FiCheckCircle, FiChevronDown, FiChevronLeft, FiChevronRight, FiHeart, FiImage, FiMessageCircle, FiMinus, FiPackage, FiPlus, FiRefreshCw, FiTag, FiTruck, FiX } from "react-icons/fi";
import { FaFacebookF, FaFire, FaStar, FaRegStar, FaTwitter } from "react-icons/fa";
import { useCategories } from "../../hooks/useCategories";
import { useCart } from "../../context/CartContext";
import { useCustomer } from "../../context/CustomerContext";
import ProductCard from "../../components/ProductCard";
import PaymentMethods from "../../components/PaymentMethods";
import { getProductPriceInfo } from "../../../lib/product-pricing.mjs";
import { getCategoryPath } from "../../../lib/category-tree.mjs";
import styles from "./page.module.css";

const money = value => Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ProductPage() {
  const categories = useCategories();
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [variantQtys, setVariantQtys] = useState({});
  const [favorite, setFavorite] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [purchaseError, setPurchaseError] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [activeReviewPhoto, setActiveReviewPhoto] = useState(0);
  const reviewDialogRef = useRef(null);
  const { addItem, products, productsLoading, productsError, showCartAfterAdd } = useCart();
  const { customer } = useCustomer();
  const product = products.find(item => item.slug === slug);

  useEffect(() => {
    setReviewOpen(false);
    setActiveReviewPhoto(0);
    setQty(1); setVariantQtys({}); setPurchaseError('');
    setActiveImageIndex(0);
    setShareUrl(window.location.href);
    try { setFavorite(JSON.parse(localStorage.getItem('doctornoon-wishlist') || '[]').includes(slug)); }
    catch { setFavorite(false); }
  }, [slug]);

  useEffect(() => {
    const dialog = reviewDialogRef.current;
    if (!dialog) return;
    if (reviewOpen) {
      const prevOverflow = document.body.style.overflow;
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = 'hidden';
      return () => {
        if (dialog.open) dialog.close();
        document.body.style.overflow = prevOverflow;
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [reviewOpen]);

  if (productsLoading) return <main className={styles.message} role="status">Loading product…</main>;
  if (productsError) return <main className={styles.message} role="alert">Unable to load this product. Please refresh to try again.</main>;
  if (!product) return <main className={styles.message}><h1>Product not found</h1><Link href="/">Back to store</Link></main>;

  const category = categories.find(item => item.id === product.categoryId);
  const categoryPath = getCategoryPath(product.categoryId, categories);
  const activeState = customer?.state || null;
  const priceInfo = getProductPriceInfo(product, { state: activeState });
  const effectivePrice = priceInfo.price;
  const effectiveOldPrice = priceInfo.oldPrice || product.oldPrice;
  const discount = Number(effectiveOldPrice) > Number(effectivePrice) ? Math.round((Number(effectiveOldPrice) - Number(effectivePrice)) / Number(effectiveOldPrice) * 100) : 0;
  const variants = Object.entries(product.adeniumOptions || {}).filter(([, price]) => price !== '' && price != null);
  const related = products.filter(item => item.categoryId === product.categoryId && item.id !== product.id).slice(0, 8);
  const rating = product.demoMetrics ? 4.4 : Number(product.rating);
  const reviewCount = product.demoMetrics ? 110 : product.reviews;
  const images = [product.image, product.image2].filter(Boolean);
  const reviewPhotos = Array.isArray(product.reviewImages) && product.reviewImages.length > 0
    ? product.reviewImages
    : (product.reviewImage ? [product.reviewImage] : []);
  const hasRealReview = reviewPhotos.length > 0 || Boolean(product.reviewText && product.reviewText.trim());

  const handleTouchStart = e => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = e => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40 && images.length > 1) {
      if (diff > 0) {
        setActiveImageIndex(current => (current + 1) % images.length);
      } else {
        setActiveImageIndex(current => (current - 1 + images.length) % images.length);
      }
    }
    setTouchStartX(null);
  };
  const highlights = [
    [product.replacementInfo, FiRefreshCw], [product.deliveryInfo, FiTruck],
    [product.supportInfo, FiMessageCircle], [product.packagingInfo, FiPackage],
  ].filter(([text]) => text);

  const toggleFavorite = () => {
    const next = !favorite;
    setFavorite(next);
    try {
      const saved = JSON.parse(localStorage.getItem('doctornoon-wishlist') || '[]');
      localStorage.setItem('doctornoon-wishlist', JSON.stringify(next ? [...new Set([...saved, slug])] : saved.filter(item => item !== slug)));
    } catch {}
  };

  const addSelection = () => {
    setPurchaseError('');
    if (!product.inStock) return false;
    if (variants.length) {
      const selected = Object.entries(variantQtys).filter(([, quantity]) => quantity > 0);
      if (!selected.length) { setPurchaseError('Please select at least one option.'); return false; }
      selected.forEach(([variant, quantity]) => addItem(product.slug, quantity, variant));
    } else addItem(product.slug, qty);
    return true;
  };

  return (
    <main className={styles.page}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        {categoryPath.length > 0 ? (
          categoryPath.map(cat => (
            <span key={cat.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Link href={`/category/${cat.slug}`}>{cat.name}</Link>
              <span>/</span>
            </span>
          ))
        ) : category ? (
          <>
            <Link href={`/category/${category.slug}`}>{category.name}</Link>
            <span>/</span>
          </>
        ) : null}
        <span>{product.title}</span>
      </nav>
      <div className={styles.layout}>
        {images.length > 1 ? (
          <div
            className={styles.carouselContainer}
            role="region"
            aria-label={`${product.title} image gallery`}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className={styles.productImage}>
              <img src={images[activeImageIndex]} alt={`${product.title} - photo ${activeImageIndex + 1}`} />
            </div>
            <button
              type="button"
              className={`${styles.carouselBtn} ${styles.prevBtn}`}
              aria-label="Previous image"
              onClick={() => setActiveImageIndex(current => (current - 1 + images.length) % images.length)}
            >
              <FiChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${styles.carouselBtn} ${styles.nextBtn}`}
              aria-label="Next image"
              onClick={() => setActiveImageIndex(current => (current + 1) % images.length)}
            >
              <FiChevronRight aria-hidden="true" />
            </button>
            <div className={styles.carouselDots} role="tablist" aria-label="Image selection">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeImageIndex}
                  aria-label={`Show image ${idx + 1}`}
                  className={`${styles.carouselDot} ${idx === activeImageIndex ? styles.carouselDotActive : ''}`}
                  onClick={() => setActiveImageIndex(idx)}
                />
              ))}
            </div>
            {/* Desktop thumbnails selector */}
            <div className={styles.desktopThumbnails} aria-hidden="true">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`${styles.desktopThumbBtn} ${idx === activeImageIndex ? styles.desktopThumbBtnActive : ''}`}
                  onClick={() => setActiveImageIndex(idx)}
                  tabIndex={-1}
                >
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={styles.productImage}>
            {product.image ? <img src={product.image} alt={product.title} /> : <span><FiImage aria-hidden="true" />No product image</span>}
          </div>
        )}
        <section className={styles.details} aria-labelledby="product-title">
          <div className={styles.titleRow}>
            <div className={styles.titleBrandGroup}>
              <h1 id="product-title">{product.title}</h1>
              {product.brand && (
                <span className={styles.brandBadge}>
                  <FiTag aria-hidden="true" />
                  {product.brand}
                </span>
              )}
            </div>
            <button type="button" className={`${styles.favorite} ${favorite ? styles.saved : ''}`} aria-label={favorite ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={favorite} onClick={toggleFavorite}><FiHeart /></button>
          </div>
          {product.soldLast24Hours > 0 && <p className={styles.sold}><FaFire aria-hidden="true" />{product.soldLast24Hours} sold in the last 24 hours</p>}
          <div className={styles.share}><span>Share this:</span><a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook"><FaFacebookF /></a><a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(product.title)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Twitter"><FaTwitter /></a></div>
          <div className={styles.rating}>
            {reviewCount > 0 ? <><span className={styles.stars} aria-hidden="true">{[1, 2, 3, 4, 5].map(star => star <= Math.round(rating) ? <FaStar key={star} /> : <FaRegStar key={star} />)}</span><span><strong>{rating.toFixed(1)}</strong> | {reviewCount} reviews</span>{product.demoMetrics && <span className={styles.demo}>Demo</span>}</> : <span className={styles.noReviews}>No reviews yet</span>}
          </div>
          <div className={styles.price}>
            <strong>Rs. {money(effectivePrice)}</strong>
            {discount > 0 && <><del>Rs. {money(effectiveOldPrice)}</del><span>{discount}% OFF</span></>}
            {Number(product.gstPercent) > 0 && (
              <span className={styles.gstBadge}>+ {product.gstPercent}% GST</span>
            )}
            {priceInfo.isStatePrice && (
              <span style={{ fontSize: '0.8rem', background: '#f7f3eb', color: '#18381b', border: '1px solid #efe9dc', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                Rate for {priceInfo.matchedState}
              </span>
            )}
          </div>
          {product.demoMetrics && <p className={styles.viewers}><span className={styles.dot} /><span><strong>14</strong> people are viewing this right now</span><span className={styles.demo}>Demo</span></p>}
          {variants.length ? <div className={styles.variants}><h2>Select options</h2>{variants.map(([variant, price]) => <div key={variant}><span>{variant}<small>Rs. {money(price)}</small></span><div className={styles.quantity}><button type="button" aria-label={`Decrease ${variant} quantity`} onClick={() => setVariantQtys(current => ({ ...current, [variant]: Math.max(0, (current[variant] || 0) - 1) }))}><FiMinus /></button><strong>{variantQtys[variant] || 0}</strong><button type="button" aria-label={`Increase ${variant} quantity`} onClick={() => setVariantQtys(current => ({ ...current, [variant]: (current[variant] || 0) + 1 }))}><FiPlus /></button></div></div>)}</div> : <div className={styles.quantityRow}><strong>Qty:</strong><div className={styles.quantity}><button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(current => Math.max(1, current - 1))}><FiMinus /></button><output aria-live="polite">{qty}</output><button type="button" aria-label="Increase quantity" onClick={() => setQty(current => current + 1)}><FiPlus /></button></div></div>}
          {purchaseError && <p role="alert" className={styles.error}>{purchaseError}</p>}
          <div className={styles.buttons}><button type="button" disabled={!product.inStock} onClick={() => { if (addSelection()) showCartAfterAdd(); }}>{product.inStock ? 'Add to Cart' : 'Sold Out'}</button><button type="button" disabled={!product.inStock} onClick={() => { if (addSelection()) router.push('/checkout'); }}>Buy It Now</button></div>
          <div className={styles.reviewTriggerWrap}>
            <button
              type="button"
              className={styles.productReviewBtn}
              onClick={() => { setActiveReviewPhoto(0); setReviewOpen(true); }}
            >
              <FiCamera aria-hidden="true" />
              <span>Product Review</span>
              {hasRealReview && <span className={styles.reviewVerifiedPill}>Real Photo</span>}
            </button>
          </div>
          <PaymentMethods />
          {highlights.length > 0 && <div className={styles.highlights}>{highlights.map(([text, Icon], index) => <div key={index}><Icon aria-hidden="true" /><span>{text}</span></div>)}</div>}
          <div className={styles.accordions}>
            {[['Product Description', product.description], ['Usage & Care Tips', product.plantCare], ['Delivery & Returns', product.deliveryReturns]].map(([title, content], index) => <details key={`${product.id}-${title}`} open={index === 0}><summary>{title}<FiChevronDown aria-hidden="true" /></summary><p>{content || 'Information has not been provided yet.'}</p></details>)}
          </div>
        </section>
      </div>
      {related.length > 0 && <section className={styles.related}><h2>You May Also Like</h2><div>{related.map(item => <ProductCard key={item.id} product={item} />)}</div></section>}
      <dialog
        ref={reviewDialogRef}
        className={styles.reviewModal}
        aria-labelledby="product-review-modal-title"
        onCancel={(e) => { e.preventDefault(); setReviewOpen(false); }}
        onClick={(e) => { if (e.target === e.currentTarget) setReviewOpen(false); }}
      >
        <div className={styles.reviewModalHeader}>
          <div>
            <span className={styles.reviewModalEyebrow}>
              <FiCheckCircle aria-hidden="true" /> VERIFIED REAL PRODUCT CHECK
            </span>
            <h2 id="product-review-modal-title">{product.title} — Product Review</h2>
          </div>
          <button
            type="button"
            className={styles.reviewModalClose}
            aria-label="Close product review"
            onClick={() => setReviewOpen(false)}
          >
            <FiX aria-hidden="true" />
          </button>
        </div>
        <div className={styles.reviewModalBody}>
          {reviewPhotos.length > 0 ? (
            <div className={styles.reviewPhotoViewer}>
              <div className={styles.reviewMainPhoto}>
                <img
                  src={reviewPhotos[Math.min(activeReviewPhoto, reviewPhotos.length - 1)]}
                  alt={`Real ${product.title} photo ${activeReviewPhoto + 1}`}
                />
              </div>
              {reviewPhotos.length > 1 && (
                <div className={styles.reviewThumbs}>
                  {reviewPhotos.map((src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`${styles.reviewThumbBtn} ${idx === activeReviewPhoto ? styles.reviewThumbBtnActive : ''}`}
                      onClick={() => setActiveReviewPhoto(idx)}
                      aria-label={`View real photo ${idx + 1}`}
                    >
                      <img src={src} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.reviewEmptyPhoto}>
              <FiImage aria-hidden="true" />
              <p>No real review photo uploaded for this product yet.</p>
            </div>
          )}
          {product.reviewText ? (
            <div className={styles.reviewTextCard}>
              <h3>Store / Customer Verification Note</h3>
              <p>{product.reviewText}</p>
            </div>
          ) : (
            <p className={styles.reviewNoText}>You can request live batch photos on WhatsApp before dispatch.</p>
          )}
        </div>
      </dialog>
    </main>
  );
}
