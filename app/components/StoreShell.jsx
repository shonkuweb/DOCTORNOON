"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiChevronDown,
  FiChevronRight,
  FiFileText,
  FiHome,
  FiInfo,
  FiLayers,
  FiLogOut,
  FiMenu,
  FiPhoneCall,
  FiSearch,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiUser,
  FiX
} from "react-icons/fi";
import AnnouncementBar from "./AnnouncementBar";
import { SparkleIcon } from "./AyurvedicIcons";
import BusinessLogo from "./BusinessLogo";
import FloatingCart from "./FloatingCart";
import SearchOverlay from "./SearchOverlay";
import { business } from "../../lib/business.mjs";
import SiteFooter from "./SiteFooter";
import { useCategories } from "../hooks/useCategories";
import { useCart } from "../context/CartContext";
import { useCustomer } from "../context/CustomerContext";
import { useStoreSettings } from "../context/StoreSettingsContext";
import { buildCategoryTree } from "../../lib/category-tree.mjs";

const StoreSearchContext = createContext(null);
export function useStoreSearch() { return useContext(StoreSearchContext); }

function CategoryFlyoutItem({ category, depth = 1, onNavigate }) {
  const hasChildren = Array.isArray(category.children) && category.children.length > 0;
  return (
    <li className={`nav-flyout-item ${hasChildren ? 'has-children' : ''}`} role="none">
      <Link
        href={`/category/${category.slug}`}
        className="nav-flyout-link"
        role="menuitem"
        onClick={onNavigate}
      >
        <span className="nav-flyout-label">{category.name}</span>
        {hasChildren && <FiChevronRight className="nav-flyout-arrow" aria-hidden="true" />}
      </Link>
      {hasChildren && (
        <ul
          className={`nav-flyout-menu level-${depth + 1}`}
          role="menu"
          aria-label={`${category.name} subcategories`}
          style={{ zIndex: 1000 + depth * 10 }}
        >
          {category.children.map(child => (
            <CategoryFlyoutItem
              key={child.id}
              category={child}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function StoreShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const allCategories = useCategories();
  const categories = allCategories.filter(category => category.isVisible !== false);
  const navCategories = categories.filter(category => category.isVisibleInNav !== false);
  const navCategoryTree = useMemo(() => buildCategoryTree(navCategories), [navCategories]);
  const [mobileExpandedCatIds, setMobileExpandedCatIds] = useState(new Set());
  const toggleMobileCat = (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    setMobileExpandedCatIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const { items, setIsSidebarOpen } = useCart();
  const { customer, logout } = useCustomer();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedFormulaSlug, setSelectedFormulaSlug] = useState("laung-shakti");
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesExpanded, setCategoriesExpanded] = useState(false);

  const isAdmin = pathname.startsWith('/admin');
  const isHome = pathname === '/';
  const categorySlug = pathname.startsWith('/category/')
    ? pathname.replace('/category/', '').split('/')[0].split('?')[0]
    : null;
  const currentCategory = categorySlug ? allCategories.find(c => c.slug === categorySlug) : null;
  const currentSubcategories = currentCategory
    ? categories.filter(c => c.parentId === currentCategory.id)
    : [];

  const homeCategories = navCategories.filter(c => !c.parentId);
  const displayHomeCategories = homeCategories.length > 0 ? homeCategories : navCategories;
  const cartCount = items.reduce((sum, i) => sum + i.qty, 0);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setCategoriesExpanded(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = event => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', closeOnEscape); };
  }, [menuOpen]);

  if (isAdmin) return children;

  const closeMenu = () => {
    setMenuOpen(false);
    setCategoriesExpanded(false);
  };

  const openCart = () => {
    closeMenu();
    setIsSidebarOpen(true);
  };

  const search = event => {
    event.preventDefault();
    if (pathname !== '/collection') router.push('/collection');
    else document.getElementById('collection-results')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await logout();
    closeMenu();
    router.push('/');
  };

  const handleSelectFormula = (slug) => {
    setSelectedFormulaSlug(slug);
    if (pathname !== "/") {
      router.push(`/#formulas-showcase`);
    } else {
      document.getElementById("formulas-showcase")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <StoreSearchContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        searchOpen,
        setSearchOpen,
        selectedFormulaSlug,
        setSelectedFormulaSlug,
      }}
    >
      <div className="mobile-page dn-store-shell">
        <AnnouncementBar />
        {/* Mobile Header (active < 1024px) */}
        <header className="header mobile-header dn-header">
          <button type="button" className="icon-btn dn-icon-btn" aria-label="Open navigation menu" onClick={() => { setSearchOpen(false); setMenuOpen(true); }}>
            <FiMenu />
          </button>
          <Link href="/" className="header-center dn-wordmark-link" aria-label={`${business.name} home`} onClick={() => { setSearchQuery(''); setSearchOpen(false); }}>
            <span className="dn-wordmark-title">DOCTOR NOON<sup>®</sup></span>
            <span className="dn-wordmark-sub">POWER OF AYURVEDA</span>
          </Link>
          <div className="header-actions dn-header-actions">
            <button
              type="button"
              className={`icon-btn dn-icon-btn dn-search-toggle ${searchOpen ? 'active' : ''}`}
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              <FiSearch />
            </button>
            <button type="button" className="icon-btn dn-icon-btn cart-header-btn" aria-label="Open cart" onClick={() => { setSearchOpen(false); openCart(); }}>
              <FiShoppingBag />
              {cartCount > 0 && <span className="cart-badge-count">{cartCount > 99 ? '99+' : cartCount}</span>}
            </button>
          </div>
        </header>

        {/* Desktop Header (active >= 1024px) */}
        <header className="desktop-header dn-desktop-header">
          <div className="desktop-header-inner dn-desktop-header-inner">
            <Link href="/" className="desktop-logo-link dn-desktop-brand-link" aria-label={`${business.name} home`} onClick={() => { setSearchQuery(''); setSearchOpen(false); }}>
              <BusinessLogo className="dn-desktop-brand-img" />
              <span className="dn-wordmark-stack">
                <span className="dn-wordmark-title">DOCTOR NOON<sup>®</sup></span>
                <span className="dn-wordmark-sub">POWER OF AYURVEDA</span>
              </span>
            </Link>

            <nav className="dn-desktop-nav" aria-label="Primary navigation">
              <Link
                href="/"
                className={`dn-desktop-nav-link ${pathname === '/' ? 'active' : ''}`}
                onClick={() => { setSearchQuery(''); setSearchOpen(false); }}
              >
                Home
              </Link>
              <Link
                href="/collection"
                className={`dn-desktop-nav-link ${pathname === '/collection' || pathname.startsWith('/category/') ? 'active' : ''}`}
                onClick={() => setSearchOpen(false)}
              >
                Products
              </Link>
              <Link
                href="/blog"
                className={`dn-desktop-nav-link ${pathname.startsWith('/blog') ? 'active' : ''}`}
                onClick={() => setSearchOpen(false)}
              >
                Blogs
              </Link>
              <Link
                href="/track-order"
                className={`dn-desktop-nav-link ${pathname === '/track-order' ? 'active' : ''}`}
                onClick={() => setSearchOpen(false)}
              >
                Track Order
              </Link>
              <Link
                href="/contact"
                className={`dn-desktop-nav-link ${pathname === '/contact' ? 'active' : ''}`}
                onClick={() => setSearchOpen(false)}
              >
                Contact
              </Link>
            </nav>

            <div className="dn-desktop-actions">
              <button
                type="button"
                className={`dn-desktop-pill-btn dn-desktop-search-trigger ${searchOpen ? 'active' : ''}`}
                aria-label={searchOpen ? "Close search" : "Search products"}
                title={searchOpen ? "Close search" : "Search products"}
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((prev) => !prev)}
              >
                <FiSearch aria-hidden="true" />
              </button>

              <div className="desktop-profile-dropdown-wrap">
                <Link
                  href={customer ? "/account" : "/login"}
                  className={`dn-desktop-pill-btn dn-desktop-account-btn customer-account-btn ${pathname === '/login' || pathname === '/account' ? 'active' : ''}`}
                  aria-label={customer ? `My Account (${customer.name || customer.phone})` : "Customer Login / Sign Up"}
                  title={customer ? "My Account" : "Sign In"}
                >
                  <span className="desktop-user-icon-wrap">
                    <FiUser aria-hidden="true" />
                    {customer && <span className="user-active-dot" aria-hidden="true" />}
                  </span>
                </Link>

                <div className="desktop-profile-flyout">
                  {customer ? (
                    <>
                      <div className="profile-flyout-header">
                        <div className="profile-flyout-avatar">
                          {(customer.name ? customer.name[0] : customer.phone[0] || 'U').toUpperCase()}
                        </div>
                        <div className="profile-flyout-details">
                          <span className="profile-flyout-name">{customer.name || 'Valued Customer'}</span>
                          <span className="profile-flyout-phone">+91 {customer.phone}</span>
                        </div>
                      </div>
                      <div className="profile-flyout-divider" />
                      <Link href="/account" className="profile-flyout-item">
                        <FiUser className="profile-flyout-icon" />
                        <span>My Profile & Orders</span>
                      </Link>
                      <Link href="/track-order" className="profile-flyout-item">
                        <FiTruck className="profile-flyout-icon" />
                        <span>Track Order</span>
                      </Link>
                      <div className="profile-flyout-divider" />
                      <button type="button" className="profile-flyout-item logout" onClick={handleLogout}>
                        <FiLogOut className="profile-flyout-icon" />
                        <span>Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="profile-flyout-guest-header">
                        <span className="profile-guest-title">Customer Account</span>
                        <span className="profile-guest-sub">Login to manage orders & tracking</span>
                      </div>
                      <div className="profile-flyout-divider" />
                      <Link href="/login" className="profile-flyout-item">
                        <FiUser className="profile-flyout-icon" />
                        <span>Sign In / Sign Up</span>
                      </Link>
                      <Link href="/track-order" className="profile-flyout-item">
                        <FiTruck className="profile-flyout-icon" />
                        <span>Track Order</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="dn-desktop-pill-btn dn-desktop-cart-btn"
                aria-label={`Open cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}
                title="Your Cart"
                onClick={() => { setSearchOpen(false); openCart(); }}
              >
                <FiShoppingBag aria-hidden="true" />
                {cartCount > 0 && (
                  <span className="dn-desktop-cart-count">{cartCount > 99 ? '99+' : cartCount}</span>
                )}
              </button>
            </div>
          </div>
        </header>

        <SearchOverlay
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          query={searchQuery}
          setQuery={setSearchQuery}
          categories={categories}
          onSelectFormula={handleSelectFormula}
        />

        {/* Circular Subcategories Row Under Navbar when viewing a Category with Subcategories */}
        {!isHome && currentSubcategories.length > 0 && (
          <section id="subcategories" className="category-strip-section" aria-label={`${currentCategory?.name || 'Category'} subcategories`}>
            <div className="category-strip-inner">
              <div className="category-strip-header">
                <div className="category-strip-title-group">
                  <span className="category-strip-badge">
                    <SparkleIcon size={14} className="category-strip-badge-icon" aria-hidden="true" />
                    <span>Subcategories</span>
                  </span>
                  <h2 className="category-strip-title">{currentCategory?.name ? `Shop ${currentCategory.name}` : "Shop by Category"}</h2>
                </div>
                <Link href="/collection" className="category-strip-view-all" aria-label="Explore all products" onClick={() => setSearchQuery('')}>
                  <span>All Products</span>
                  <FiChevronRight className="category-strip-view-icon" aria-hidden="true" />
                </Link>
              </div>

              <div className="category-row">
                {currentSubcategories.map((sub, index) => (
                  <Link
                    key={sub.id}
                    href={`/category/${sub.slug}`}
                    className="category-modern"
                    onClick={() => setSearchQuery('')}
                  >
                    <div className={`category-icon-modern tone-${index % 2 === 0 ? 'a' : 'b'}`}>
                      {sub.image ? (
                        <img
                          src={sub.image}
                          alt={sub.name}
                          loading="lazy"
                        />
                      ) : (
                        <SparkleIcon size={14} aria-hidden="true" />
                      )}
                    </div>
                    <span className="category-name">{sub.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {children}
        <SiteFooter />

        {/* Hamburger Modal Drawer */}
        {menuOpen && <button className="menu-overlay blur-overlay" aria-label="Close menu overlay" onClick={closeMenu} />}
        <aside className={`side-menu ${menuOpen ? 'open' : ''}`} aria-label="Website navigation menu">
          <div className="side-menu-head">
            <div className="side-menu-title-wrap">
              <span className="side-menu-leaf-badge"><SparkleIcon size={16} /></span>
              <strong>Menu</strong>
            </div>
            <button type="button" className="close-btn-modern" aria-label="Close menu" onClick={closeMenu}>
              <FiX />
            </button>
          </div>

          <div className="side-menu-body">
            <nav className="side-menu-links" aria-label="Mobile navigation">
              {/* 1. Home */}
              <Link href="/" className="side-menu-link" onClick={() => { closeMenu(); setSearchQuery(''); }}>
                <div className="side-menu-item-left">
                  <span className="side-menu-icon-wrap"><FiHome /></span>
                  <span className="side-menu-text">Home</span>
                </div>
                <FiChevronRight className="side-menu-arrow" />
              </Link>

              {/* 2. Categories */}
              <div className="side-menu-accordion">
                <button
                  type="button"
                  className={`side-menu-link-btn ${categoriesExpanded ? 'active' : ''}`}
                  onClick={() => setCategoriesExpanded(prev => !prev)}
                  aria-expanded={categoriesExpanded}
                >
                  <div className="side-menu-item-left">
                    <span className="side-menu-icon-wrap"><FiLayers /></span>
                    <span className="side-menu-text">Categories</span>
                  </div>
                  <FiChevronDown className={`accordion-chevron ${categoriesExpanded ? 'rotated' : ''}`} />
                </button>
                {categoriesExpanded && (
                  <div className="accordion-categories-list" id="menu-categories-list">
                    {navCategoryTree.map(category => (
                      <div key={category.id} className="accordion-category-group">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Link
                            href={`/category/${category.slug}`}
                            className="accordion-category-item"
                            style={{ flex: 1, fontWeight: category.children?.length ? 600 : 400 }}
                            onClick={() => { closeMenu(); setSearchQuery(''); }}
                          >
                            <span className="accordion-category-dot"><FiTag aria-hidden="true" /></span>
                            <span className="accordion-category-name">{category.name}</span>
                          </Link>
                          {category.children?.length > 0 && (
                            <button
                              type="button"
                              onClick={(e) => toggleMobileCat(category.id, e)}
                              style={{ background: 'none', border: 'none', padding: '10px 14px', cursor: 'pointer', color: '#18381b' }}
                              aria-label={`Drop down subcategories for ${category.name}`}
                            >
                              <FiChevronDown style={{ transform: mobileExpandedCatIds.has(category.id) ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                            </button>
                          )}
                        </div>
                        {category.children?.length > 0 && mobileExpandedCatIds.has(category.id) && (
                          <div style={{ paddingLeft: '1.25rem', background: 'rgba(24, 56, 27, 0.04)', borderRadius: '6px', margin: '2px 0 6px' }}>
                            {category.children.map(sub => (
                              <Link
                                key={sub.id}
                                href={`/category/${sub.slug}`}
                                className="accordion-category-item"
                                style={{ padding: '8px 10px', fontSize: '0.88rem' }}
                                onClick={() => { closeMenu(); setSearchQuery(''); }}
                              >
                                <span style={{ marginRight: '6px', opacity: 0.6 }}>↳</span>
                                <span>{sub.name}</span>
                                <FiChevronRight className="accordion-item-arrow" />
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    <Link
                      href="/categories"
                      className="accordion-category-item view-all"
                      onClick={() => { closeMenu(); setSearchQuery(''); }}
                    >
                      <span className="accordion-category-dot">📂</span>
                      <span className="accordion-category-name">All Categories</span>
                      <FiChevronRight className="accordion-item-arrow" />
                    </Link>
                  </div>
                )}
              </div>

              {/* 3. Track Order */}
              <Link href="/track-order" className="side-menu-link" onClick={closeMenu}>
                <div className="side-menu-item-left">
                  <span className="side-menu-icon-wrap"><FiTruck /></span>
                  <span className="side-menu-text">Track Order</span>
                </div>
                <FiChevronRight className="side-menu-arrow" />
              </Link>

              {/* 4. About Us */}
              <Link href="/about" className="side-menu-link" onClick={closeMenu}>
                <div className="side-menu-item-left">
                  <span className="side-menu-icon-wrap"><FiInfo /></span>
                  <span className="side-menu-text">About Us</span>
                </div>
                <FiChevronRight className="side-menu-arrow" />
              </Link>

              {/* 5. Contact Us */}
              <Link href="/contact" className="side-menu-link" onClick={closeMenu}>
                <div className="side-menu-item-left">
                  <span className="side-menu-icon-wrap"><FiPhoneCall /></span>
                  <span className="side-menu-text">Contact Us</span>
                </div>
                <FiChevronRight className="side-menu-arrow" />
              </Link>

              {/* 6. Blogs */}
              <Link href="/blog" className="side-menu-link" onClick={closeMenu}>
                <div className="side-menu-item-left">
                  <span className="side-menu-icon-wrap"><FiFileText /></span>
                  <span className="side-menu-text">Blogs</span>
                </div>
                <FiChevronRight className="side-menu-arrow" />
              </Link>

              {/* 7. Accounts */}
              <Link
                href={customer ? "/account" : "/login"}
                className="side-menu-link"
                onClick={closeMenu}
              >
                <div className="side-menu-item-left">
                  <span className="side-menu-icon-wrap"><FiUser /></span>
                  <span className="side-menu-text">Accounts</span>
                </div>
                <FiChevronRight className="side-menu-arrow" />
              </Link>
            </nav>
          </div>

          {/* Clean User & Support Footer (No categories pinned at the bottom!) */}
          <div className="side-menu-footer">
            {customer ? (
              <div className="menu-user-card">
                <div className="menu-user-info">
                  <div className="menu-user-left" style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <div className="menu-user-avatar">
                      {(customer.name ? customer.name[0] : customer.phone[0] || 'U').toUpperCase()}
                    </div>
                    <div className="menu-user-details">
                      <p className="menu-user-name">{customer.name || 'Valued Customer'}</p>
                      <p className="menu-user-phone">+91 {customer.phone}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="menu-logout-btn"
                    onClick={handleLogout}
                    aria-label="Log out of account"
                    title="Log out"
                  >
                    <FiLogOut />
                  </button>
                </div>
                <div className="menu-user-profile-links">
                  <Link href="/account" className="menu-user-pill-link" onClick={closeMenu}>
                    <FiUser />
                    <span>My Profile</span>
                  </Link>
                  <Link href="/track-order" className="menu-user-pill-link" onClick={closeMenu}>
                    <FiTruck />
                    <span>Track Order</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="menu-guest-actions">
                <div className="menu-guest-btns-row">
                  <Link href="/login" className="menu-guest-btn login" onClick={closeMenu}>
                    Log In
                  </Link>
                  <Link href="/login?mode=signup" className="menu-guest-btn signup" onClick={closeMenu}>
                    Sign Up
                  </Link>
                </div>
              </div>
            )}
            <div className="menu-support-note">
              <span>Need help? </span>
              <a href={`tel:${business.phone}`} className="menu-support-link">{business.phone}</a>
            </div>
          </div>
        </aside>

        <FloatingCart hidden={menuOpen} />
      </div>
    </StoreSearchContext.Provider>
  );
}
