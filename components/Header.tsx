'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Heart, ShoppingBag, User, ChevronDown, Menu } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function Header() {
  const pathname = usePathname();
  const isProductPage = pathname?.startsWith('/product');
  const isProfilePage = pathname?.startsWith('/profile');
  const [isScrolled, setIsScrolled] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const { cartCount, wishlistCount, user, openCart, openWishlist, openAuth, openProfile } =
    useStore();

  useEffect(() => {
    if (cartCount > 0) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 500);
      return () => clearTimeout(t);
    }
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const setMobileDrawerOpen = (open: boolean) => {
    const fkSetMenu = (window as unknown as { fkSetMenu?: (o: boolean) => void }).fkSetMenu;
    if (typeof fkSetMenu === 'function') {
      fkSetMenu(open);
      return;
    }
    const drawer = document.getElementById('fkMobileDrawer');
    const menuBtn = document.getElementById('menu');
    if (drawer) {
      drawer.classList.toggle('is-open', open);
      drawer.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      if ('inert' in drawer) (drawer as HTMLElement & { inert: boolean }).inert = !open;
    }
    document.body.classList.toggle('fk-menu-open', open);
    document.body.classList.toggle('menu-open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
  };

  const toggleMobileDrawer = () => {
    if ((window as unknown as { __fkRuntime06Ready?: boolean }).__fkRuntime06Ready) return;
    const drawer = document.getElementById('fkMobileDrawer');
    const isOpen = Boolean(
      drawer && (drawer.classList.contains('is-open') || drawer.classList.contains('open'))
    );
    setMobileDrawerOpen(!isOpen);
  };

  const closeMobileDrawer = () => {
    if ((window as unknown as { __fkRuntime06Ready?: boolean }).__fkRuntime06Ready) return;
    setMobileDrawerOpen(false);
  };

  const initials = user
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';

  return (
    <header
      className={`fk-fullwidth-nav ${isScrolled ? 'is-scrolled' : ''}`}
      style={{
        background: 'linear-gradient(90deg, #235347 0%, #0b2b26 100%)',
        boxShadow: isScrolled
          ? '0 10px 30px rgba(5, 31, 32, 0.24)'
          : '0 2px 12px rgba(5, 31, 32, 0.08)',
        backdropFilter: 'blur(12px)',
        transition: 'box-shadow 0.25s ease',
      }}
    >
      <div className="max-w-[1220px] w-full mx-auto h-[68px] px-6 sm:px-10 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <a
          href="/#home"
          data-open-page="home"
          className="inline-flex items-center gap-2.5 text-white no-underline shrink-0 group"
        >
          <span className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center group-hover:bg-white/15 transition">
            <svg viewBox="0 0 40 40" width="18" height="18" aria-hidden="true">
              <path d="M2 2h35L25 14H14v24H2z" fill="#ffffff" />
              <path d="M17 17h15L17 32z" fill="#8EB69B" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span
              className="font-bold text-[15px] tracking-[0.16em] text-white"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              FORMKALP
            </span>
            <span className="text-[9px] tracking-[0.22em] text-[#DAF1DE]/75 uppercase mt-0.5 hidden sm:block">
              Object Studio
            </span>
          </span>
        </a>

        {/* Center: Navigation Links */}
        <nav aria-label="Main navigation" className="fk-fullwidth-links" id="links">
          <a href="/#home" className={isProductPage || isProfilePage ? '' : 'active'} data-open-page="home">
            Home
          </a>
          <a href="/#manifesto" data-open-page="manifesto">
            Manifesto
          </a>
          <a href="/#lazy-rchitect" data-open-page="lazy-rchitect">
            Architecture
          </a>
          <a href="/#products" className={isProductPage ? 'active' : ''} data-open-page="products">
            Store
          </a>
          <a href="/#formlab" data-open-page="formlab">
            FormLab
          </a>
        </nav>

        {/* Right: Wishlist, Cart, Divider, Auth/Profile */}
        <div className="inline-flex items-center gap-2 shrink-0">
          {/* Wishlist */}
          <button
            type="button"
            onClick={openWishlist}
            title="Wishlist"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-[#DAF1DE]/20 text-white inline-flex items-center justify-center transition cursor-pointer"
          >
            <Heart
              size={16}
              strokeWidth={1.85}
              className={wishlistCount > 0 ? 'fill-[#DAF1DE] text-[#DAF1DE]' : ''}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DAF1DE] text-[#051F20] text-[10px] font-bold flex items-center justify-center border border-[#0b2b26]">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={openCart}
            title="View Cart"
            aria-label={`View Cart (${cartCount} items)`}
            className={`relative h-9 rounded-xl border inline-flex items-center gap-2 text-xs font-semibold transition cursor-pointer ${
              cartCount > 0
                ? 'px-3 bg-[#DAF1DE] border-[#DAF1DE] text-[#051F20] hover:bg-white'
                : 'px-2.5 bg-white/10 border-[#DAF1DE]/20 text-white hover:bg-white/20'
            } ${cartBump ? 'fk-cart-bump' : ''}`}
          >
            <ShoppingBag size={15} strokeWidth={1.85} />
            {cartCount > 0 ? (
              <span className="tabular-nums">Cart ({cartCount})</span>
            ) : null}
          </button>

          {/* Subtle Divider */}
          <span className="hidden sm:block w-px h-5 bg-[#DAF1DE]/20 mx-1" aria-hidden="true" />

          {/* User Profile / Login */}
          {user ? (
            <button
              type="button"
              onClick={() => openProfile('overview')}
              title="Open Profile"
              aria-label="Open User Profile"
              className={`hidden sm:inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-xl text-[#051F20] text-xs font-semibold transition cursor-pointer shadow-sm ${
                isProfilePage ? 'bg-[#DAF1DE] ring-2 ring-[#8EB69B]' : 'bg-white hover:bg-[#DAF1DE]'
              }`}
            >
              <span className="w-6 h-6 rounded-lg bg-[#163832] text-white text-[10px] font-bold flex items-center justify-center">
                {initials}
              </span>
              <span>{user.name.split(' ')[0]}</span>
              <ChevronDown size={13} className="text-[#235347]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuth('login')}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-white hover:bg-[#DAF1DE] text-[#051F20] text-xs font-semibold transition cursor-pointer shadow-sm"
            >
              <User size={14} />
              <span>Login / Sign up</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="fk-glass-menu-mobile w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-[#DAF1DE]/20 text-white items-center justify-center cursor-pointer"
            id="menu"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="fkMobileDrawer"
            onClick={toggleMobileDrawer}
          >
            <Menu size={17} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <aside
        className="fk-mobile-drawer"
        id="fkMobileDrawer"
        aria-label="Navigation Menu"
        aria-hidden="true"
      >
        <div className="fk-drawer-head">
          <span
            className="font-bold text-sm tracking-[0.14em] text-[#051F20]"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            FORMKALP
          </span>
          <button
            className="fk-drawer-close"
            id="fkDrawerClose"
            aria-label="Close menu"
            onClick={closeMobileDrawer}
          >
            ✕
          </button>
        </div>

        <div className="fk-drawer-links">
          <a href="/#home" data-open-page="home" onClick={closeMobileDrawer}>
            Home
          </a>
          <a href="/#manifesto" data-open-page="manifesto" onClick={closeMobileDrawer}>
            Manifesto
          </a>
          <a href="/#lazy-rchitect" data-open-page="lazy-rchitect" onClick={closeMobileDrawer}>
            Architecture ↗
          </a>
          <a href="/#products" data-open-page="products" onClick={closeMobileDrawer}>
            Store
          </a>
          <a href="/#formlab" data-open-page="formlab" onClick={closeMobileDrawer}>
            FormLab
          </a>
        </div>

        <div className="mt-auto flex flex-col gap-2.5 pt-4 border-t border-[#DAF1DE]">
          {user ? (
            <button
              type="button"
              className="fk-mode-btn is-active"
              onClick={() => {
                closeMobileDrawer();
                openProfile('overview');
              }}
            >
              Profile ({user.name.split(' ')[0]})
            </button>
          ) : (
            <button
              type="button"
              className="fk-mode-btn is-active"
              onClick={() => {
                closeMobileDrawer();
                openAuth('login');
              }}
            >
              Login / Sign up
            </button>
          )}
          <button
            type="button"
            className="fk-mode-btn"
            onClick={() => {
              closeMobileDrawer();
              openCart();
            }}
          >
            View Cart ({cartCount})
          </button>
          <button
            type="button"
            className="fk-mode-btn"
            onClick={() => {
              closeMobileDrawer();
              openWishlist();
            }}
          >
            Wishlist ({wishlistCount})
          </button>
        </div>
      </aside>
    </header>
  );
}
