'use client';

import React, { useRef, useState } from 'react';
import {
  Heart,
  ArrowRight,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  Clock,
  CreditCard,
  Star,
  Plus,
  Minus,
} from 'lucide-react';
import { Product } from '@/data/products';
import { useStore } from '@/context/StoreContext';

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

const EXPLORE_CARDS = [
  {
    title: 'Explore',
    accent: 'Lamps',
    image: 'https://images.unsplash.com/photo-1547908068-085fb1448212?auto=format&fit=crop&w=700&q=80',
  },
  {
    title: 'Explore',
    accent: 'Vessels',
    image: 'https://images.unsplash.com/photo-1619596660337-9a9c32f956df?auto=format&fit=crop&w=700&q=80',
  },
  {
    title: 'Explore',
    accent: 'Workspace',
    image: '/images/exact-furniture-hero.jpg',
  },
  {
    title: 'Explore',
    accent: 'Sculptures',
    image: 'https://images.unsplash.com/photo-1752223638233-4c9545333f89?auto=format&fit=crop&w=700&q=80',
  },
];

const GALLERY_ITEMS = [
  { label: 'Monolith & Origami Series', image: '/images/project-living.jpg' },
  { label: 'Cantilevered Forms', image: '/images/project-chair.jpg' },
  { label: 'Botanical Vessels', image: '/images/project-bonsai.jpg' },
  { label: 'Spatial Terraces', image: '/images/project-terrace.jpg' },
  { label: 'Studio Editions', image: '/images/luxury-feature-interior.jpg' },
];

const REVIEWS = [
  {
    quote:
      'The Origami Fold Lamp transformed our studio lounge. The 0.16mm layer texture catches warm light beautifully.',
    author: 'Aarav Mehta',
    role: 'Principal Architect · Mumbai',
    initials: 'AM',
  },
  {
    quote:
      'Incredible precision and fast dispatch from New Delhi. The Sculptural Vessel feels like a gallery piece.',
    author: 'Ananya Kapoor',
    role: 'Interior Stylist · New Delhi',
    initials: 'AK',
  },
  {
    quote:
      'Ordered custom Katha lamps for our boutique hotel suites — every single piece arrived immaculately finished.',
    author: 'Rohan Malhotra',
    role: 'Hospitality Founder · Jaipur',
    initials: 'RM',
  },
  {
    quote:
      'The Modular Desk Organiser completely elevated my daily workspace. Clean geometry and thoughtful weight.',
    author: 'Siddharth Rao',
    role: 'Product Designer · Bengaluru',
    initials: 'SR',
  },
  {
    quote:
      'FormKalp’s bespoke 3D trophies gave our architecture awards a truly sculptural, unforgettable presence.',
    author: 'Meera Nair',
    role: 'Design Director · Kochi',
    initials: 'MN',
  },
  {
    quote:
      'Sustainable bio-PLA with zero compromise on finish. The Monolith Fluted Lamp is a centerpiece in our home.',
    author: 'Kabir Sethi',
    role: 'Collector · Gurugram',
    initials: 'KS',
  },
];

const CATEGORY_CAROUSEL = [
  { label: 'All Objects', image: '/images/project-living.jpg' },
  { label: 'Origami Lamps', image: 'https://images.unsplash.com/photo-1547908068-085fb1448212?auto=format&fit=crop&w=400&q=80' },
  { label: 'Katha Lamps', image: 'https://images.unsplash.com/photo-1652342516776-6e5fd8b871ee?auto=format&fit=crop&w=400&q=80' },
  { label: 'Monolith Lamps', image: '/images/luxury-feature-interior.jpg' },
  { label: 'Vessels', image: 'https://images.unsplash.com/photo-1619596660337-9a9c32f956df?auto=format&fit=crop&w=400&q=80' },
  { label: 'Planters', image: 'https://images.unsplash.com/photo-1769738468486-3de85d2dc6b2?auto=format&fit=crop&w=400&q=80' },
  { label: 'Bookends', image: '/images/project-terrace.jpg' },
  { label: 'Desk Systems', image: '/images/exact-furniture-hero.jpg' },
  { label: 'Pen Stands', image: '/images/project-chair.jpg' },
  { label: 'Trophies', image: 'https://images.unsplash.com/photo-1752223638233-4c9545333f89?auto=format&fit=crop&w=400&q=80' },
  { label: 'Corporate Gifts', image: '/images/hero-concept-to-reality.jpg' },
  { label: 'Bespoke 3D', image: '/images/hero-architecture.jpg' },
];

export default function HomeSection() {
  const {
    products,
    categories,
    cart,
    wishlist,
    openProduct,
    addToCart,
    updateCartQty,
    toggleWishlist,
    isWishlisted,
  } = useStore();
  const displayCategories =
    categories.length > 0
      ? [{ id: 'all', title: 'All Objects', image: '/images/project-living.jpg' }, ...categories]
      : CATEGORY_CAROUSEL.map((c) => ({ id: c.label, title: c.label, image: c.image }));
  const gridProducts = products.slice(0, 12);
  const carouselProducts = products;
  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));
  const carouselRef = useRef<HTMLDivElement>(null);
  const productCarouselRef = useRef<HTMLDivElement>(null);
  const reviewCarouselRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir === 'left' ? -320 : 320,
      behavior: 'smooth',
    });
  };

  const scrollProductCarousel = (dir: 'left' | 'right') => {
    if (!productCarouselRef.current) return;
    productCarouselRef.current.scrollBy({
      left: dir === 'left' ? -360 : 360,
      behavior: 'smooth',
    });
  };

  const scrollReviewCarousel = (dir: 'left' | 'right') => {
    if (!reviewCarouselRef.current) return;
    reviewCarouselRef.current.scrollBy({
      left: dir === 'left' ? -360 : 360,
      behavior: 'smooth',
    });
  };

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const defaultColor = product.colors[0] || {
      name: 'Standard',
      hex: '#163832',
      finish: 'Standard',
      priceDelta: 0,
    };
    const defaultSize = product.sizes[0] || {
      name: 'Standard',
      dimensions: 'Standard',
      priceDelta: 0,
    };
    const price =
      product.basePrice + (defaultColor?.priceDelta || 0) + (defaultSize?.priceDelta || 0);
    addToCart({
      productId: product.id,
      name: product.name,
      code: product.code,
      image: product.image,
      colorName: defaultColor.name,
      colorHex: defaultColor.hex,
      sizeName: defaultSize.name,
      sizeDimensions: defaultSize.dimensions,
      unitPrice: price,
      qty: 1,
    });
  };

  const renderProductCard = (product: Product, keyPrefix: string, extraClassName = '') => {
    const wished = isWishlisted(product.id);
    const cartEntry = cart.find((item) => item.productId === product.id);
    const cardQty = cart
      .filter((item) => item.productId === product.id)
      .reduce((sum, item) => sum + item.qty, 0);

    return (
      <article
        key={`${keyPrefix}-${product.id}`}
        onClick={() => openProduct(product.id)}
        className={`group cursor-pointer rounded-2xl border border-[#8EB69B]/35 bg-white hover:border-[#163832] transition-all duration-300 overflow-hidden flex flex-col shadow-[0_4px_20px_rgba(5,31,32,0.04)] hover:shadow-[0_18px_40px_rgba(5,31,32,0.11)] hover:-translate-y-1 ${extraClassName}`}
      >
        <div className="relative aspect-[4/4] bg-[#F4F7F4] overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051F20]/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 pointer-events-none" />

          {/* Square Glass Wishlist Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id, product.name);
            }}
            aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`absolute top-3 right-3 w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md border transition-all duration-200 ${
              wished
                ? 'bg-[#163832]/85 border-[#163832] text-white shadow-md'
                : 'bg-white/35 border-white/55 text-[#051F20] hover:bg-white/60 shadow-sm'
            }`}
          >
            <Heart size={16} className={wished ? 'fill-white' : ''} />
          </button>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <h3
              className="text-base font-semibold leading-snug line-clamp-2"
              style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
            >
              {product.name}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#235347] shrink-0 pt-0.5">
              <Star size={12} className="fill-[#163832] text-[#163832]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="text-lg font-semibold text-[#051F20] tabular-nums">
              {formatINR(product.basePrice)}
            </div>

            {cartEntry && cardQty > 0 ? (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{ height: '42px', minHeight: '42px' }}
                className="w-full rounded-xl bg-[#051F20] text-white flex items-center justify-between px-2 fk-added-pop"
              >
                <button
                  type="button"
                  onClick={() => updateCartQty(cartEntry.key, -1)}
                  aria-label={`Decrease quantity of ${product.name}`}
                  style={{ height: '32px', minHeight: '32px' }}
                  className="w-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                >
                  <Minus size={14} />
                </button>
                <span className="text-sm font-semibold tabular-nums">{cardQty}</span>
                <button
                  type="button"
                  onClick={() => updateCartQty(cartEntry.key, 1)}
                  aria-label={`Increase quantity of ${product.name}`}
                  style={{ height: '32px', minHeight: '32px' }}
                  className="w-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => handleQuickAdd(e, product)}
                style={{ height: '42px', minHeight: '42px' }}
                className="w-full rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition-all duration-200 inline-flex items-center justify-center active:scale-95"
              >
                Add to Cart
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="combined-page active bg-white text-[#051F20]" id="home">
      {/* 1. HERO BANNER (Full Width, Image Only, No Text, No CTA) */}
      <section className="w-full pt-[66px] pb-6" id="home-hero">
        <div className="relative w-full overflow-hidden min-h-[460px] sm:min-h-[580px]">
          <img
            src="/images/hero-banner.jpg"
            alt="FormKalp Hero"
            className="w-full h-[460px] sm:h-[580px] object-cover object-center block"
          />
        </div>
      </section>

      {/* 1B. CATEGORY CAROUSEL + TRUST STRIP (Bottom of Hero) */}
      <section className="pb-10 px-4 sm:px-8 max-w-[1380px] mx-auto">
        {/* Carousel */}
        <div className="relative flex items-center">
          <button
            type="button"
            onClick={() => scrollCarousel('left')}
            aria-label="Scroll categories left"
            className="hidden sm:flex absolute -left-3 z-10 w-10 h-10 rounded-full bg-white border border-[#8EB69B]/50 shadow-md items-center justify-center text-[#051F20] hover:bg-[#DAF1DE] transition"
          >
            <ChevronLeft size={18} />
          </button>

          <div
            ref={carouselRef}
            className="flex items-start gap-4 sm:gap-5 overflow-x-auto scroll-smooth py-3 px-1 w-full no-scrollbar"
          >
            {displayCategories.map((cat) => (
              <a
                key={cat.id}
                href="#products"
                data-open-page="products"
                className="group shrink-0 flex flex-col items-center gap-2.5 w-[96px] sm:w-[108px] text-center no-underline"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#F7FBF8] border border-[#8EB69B]/35 group-hover:border-[#163832] group-hover:shadow-md overflow-hidden p-1.5 transition">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition duration-500"
                  />
                </div>
                <span className="text-xs font-medium text-[#051F20] group-hover:text-[#163832] leading-tight">
                  {cat.title}
                </span>
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollCarousel('right')}
            aria-label="Scroll categories right"
            className="hidden sm:flex absolute -right-3 z-10 w-10 h-10 rounded-full bg-white border border-[#8EB69B]/50 shadow-md items-center justify-center text-[#051F20] hover:bg-[#DAF1DE] transition"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* 4-Column Trust Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-[#8EB69B]/35 shadow-[0_2px_12px_rgba(5,31,32,0.03)]">
            <div className="w-10 h-10 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center shrink-0">
              <Truck size={18} />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#051F20]">Studio Dispatch</div>
              <div className="text-[11px] text-[#235347]">Crafted in New Delhi</div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-[#8EB69B]/35 shadow-[0_2px_12px_rgba(5,31,32,0.03)]">
            <div className="w-10 h-10 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center shrink-0">
              <ShieldCheck size={18} />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#051F20]">0.16mm Precision</div>
              <div className="text-[11px] text-[#235347]">Certified bio-polymer craft</div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-[#8EB69B]/35 shadow-[0_2px_12px_rgba(5,31,32,0.03)]">
            <div className="w-10 h-10 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center shrink-0">
              <Clock size={18} />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#051F20]">5-Day Delivery</div>
              <div className="text-[11px] text-[#235347]">Insured pan-India shipping</div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-[#8EB69B]/35 shadow-[0_2px_12px_rgba(5,31,32,0.03)]">
            <div className="w-10 h-10 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center shrink-0">
              <CreditCard size={18} />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#051F20]">Secure Payment</div>
              <div className="text-[11px] text-[#235347]">UPI, Cards &amp; Studio Invoice</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BESTSELLING PRODUCTS GRID */}
      <section className="py-10 px-4 sm:px-8 max-w-[1380px] mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <p
              className="text-xs sm:text-sm font-medium mb-1"
              style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
            >
              Studio Essentials · Planet-Friendly
            </p>
            <h2
              className="text-2xl sm:text-3xl font-semibold tracking-tight"
              style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
            >
              Bestselling <Sparkles size={18} className="inline text-[#163832] mx-1" />{' '}
              <span
                className="italic font-serif font-normal"
                style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
              >
                Products
              </span>
            </h2>
          </div>

          <a
            href="#products"
            data-open-page="products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#163832] hover:text-[#051F20] transition"
          >
            <span>More products</span>
            <ArrowRight size={15} />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {gridProducts.map((product) => renderProductCard(product, 'grid'))}
        </div>
      </section>

      {/* 2B. PRODUCT CAROUSEL */}
      <section className="py-10 px-4 sm:px-8 max-w-[1380px] mx-auto">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p
              className="text-xs sm:text-sm font-medium mb-1"
              style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
            >
              Curated Studio Lineup
            </p>
            <h2
              className="text-2xl sm:text-3xl font-semibold tracking-tight"
              style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
            >
              Featured{' '}
              <span
                className="italic font-serif font-normal"
                style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
              >
                Carousel
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollProductCarousel('left')}
              aria-label="Scroll products left"
              className="w-10 h-10 rounded-full bg-white border border-[#8EB69B]/50 shadow-sm flex items-center justify-center text-[#051F20] hover:bg-[#DAF1DE] transition"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollProductCarousel('right')}
              aria-label="Scroll products right"
              className="w-10 h-10 rounded-full bg-white border border-[#8EB69B]/50 shadow-sm flex items-center justify-center text-[#051F20] hover:bg-[#DAF1DE] transition"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div
          ref={productCarouselRef}
          className="flex gap-5 overflow-x-auto scroll-smooth pb-4 no-scrollbar"
        >
          {carouselProducts.map((product) =>
            renderProductCard(product, 'carousel', 'shrink-0 w-[270px] sm:w-[295px]')
          )}
        </div>
      </section>

      {/* 2C. WISHLIST SECTION */}
      <section id="wishlist-section" className="py-10 px-4 sm:px-8 max-w-[1380px] mx-auto">
        <div className="rounded-3xl bg-[#F7FBF8] border border-[#DAF1DE] p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p
                className="text-xs sm:text-sm font-medium mb-1"
                style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
              >
                Saved For Later
              </p>
              <h2
                className="text-2xl sm:text-3xl font-semibold tracking-tight"
                style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
              >
                Your{' '}
                <span
                  className="italic font-serif font-normal"
                  style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
                >
                  Wishlist
                </span>{' '}
                ({wishlistedProducts.length})
              </h2>
            </div>
          </div>

          {wishlistedProducts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#8EB69B]/35 p-8 text-center space-y-2">
              <Heart size={28} className="mx-auto text-[#8EB69B]" />
              <p className="text-sm text-[#235347]">
                No objects saved yet. Tap the heart icon on any product card to add it to your
                Wishlist.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {wishlistedProducts.map((product) => renderProductCard(product, 'wishlist'))}
            </div>
          )}
        </div>
      </section>

      {/* 3. EXPLORE 4 CATEGORY CARDS */}
      <section className="py-10 px-4 sm:px-8 max-w-[1380px] mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {EXPLORE_CARDS.map((card) => (
            <a
              key={card.accent}
              href="#products"
              data-open-page="products"
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-[#8EB69B]/40 shadow-md"
            >
              <img
                src={card.image}
                alt={`${card.title} ${card.accent}`}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#051F20]/85 via-[#051F20]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col items-center text-center gap-2.5">
                <div className="text-white text-base sm:text-lg font-medium leading-tight">
                  {card.title}{' '}
                  <span className="italic font-serif font-normal text-[#DAF1DE]">
                    {card.accent}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-white text-[#051F20] text-xs font-semibold group-hover:bg-[#DAF1DE] transition">
                  Shop →
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 4. SPLIT FEATURE 1: BEST SELLERS (Left Text / Right Image) */}
      <section className="py-10 px-4 sm:px-8 max-w-[1380px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2
              className="text-3xl sm:text-4xl font-semibold tracking-tight"
              style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
            >
              Best{' '}
              <span
                className="italic font-serif font-normal"
                style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
              >
                sellers
              </span>
            </h2>
            <p
              className="text-sm sm:text-base leading-relaxed max-w-md"
              style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
            >
              Sculpted ambient luminaires and architectural vessels crafted at 0.16mm layer
              precision — a balanced blend of computational geometry and warm tactile presence.
            </p>
            <div className="pt-1">
              <a
                href="#products"
                data-open-page="products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition"
              >
                Shop now →
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl overflow-hidden border border-[#8EB69B]/40 aspect-[16/10] shadow-lg">
              <img
                src="/images/project-living.jpg"
                alt="Best selling FormKalp luminaires"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. SPLIT FEATURE 2: NEW ARRIVAL (Left Image / Right Text) */}
      <section className="py-10 px-4 sm:px-8 max-w-[1380px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="rounded-3xl overflow-hidden border border-[#8EB69B]/40 aspect-[16/10] shadow-lg">
              <img
                src="/images/project-bonsai.jpg"
                alt="New arrival sculptural objects"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
            <h2
              className="text-3xl sm:text-4xl font-semibold tracking-tight"
              style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
            >
              New{' '}
              <span
                className="italic font-serif font-normal"
                style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
              >
                Arrival
              </span>
            </h2>
            <p
              className="text-sm sm:text-base leading-relaxed max-w-md"
              style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
            >
              Introducing the Monolith Fluted Lamp and Cantilever Bookends — limited-run studio
              editions engineered for quiet architectural interiors.
            </p>
            <div className="pt-1">
              <a
                href="#products"
                data-open-page="products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition"
              >
                Shop now →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. INSPIRATION GALLERY */}
      <section className="py-12 px-4 sm:px-8 max-w-[1380px] mx-auto">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p
              className="text-xs sm:text-sm font-medium"
              style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
            >
              Thoughtful, Precision-Crafted Ideas
            </p>
            <h2
              className="text-2xl sm:text-3xl font-semibold tracking-tight"
              style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
            >
              and Inspiration ✦{' '}
              <span
                className="italic font-serif font-normal"
                style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
              >
                Gallery
              </span>
            </h2>
          </div>
          <a
            href="#lazy-rchitect"
            data-open-page="lazy-rchitect"
            className="text-xs font-semibold text-[#163832] hover:text-[#051F20]"
          >
            View Portfolio →
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {GALLERY_ITEMS.map((item) => (
            <div
              key={item.label}
              className="group relative aspect-[4/4] rounded-2xl overflow-hidden border border-[#8EB69B]/35"
            >
              <img
                src={item.image}
                alt={item.label}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#051F20]/80 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 text-xs font-medium text-white">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 7. RATING & REVIEWS CAROUSEL */}
      <section className="py-12 px-4 sm:px-8 max-w-[1380px] mx-auto">
        <div className="rounded-3xl bg-[#F7FBF8] border border-[#DAF1DE] p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-[#DAF1DE]">
            <div className="flex flex-wrap items-center gap-5">
              <div className="text-4xl sm:text-5xl font-semibold text-[#051F20] tabular-nums">
                4.9<span className="text-lg text-[#235347] font-normal">/5</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} size={14} className="fill-[#163832] text-[#163832]" />
                  ))}
                </div>
                <p className="text-xs text-[#235347] max-w-sm leading-relaxed">
                  Verified reviews from architects, interior stylists, and collectors across India.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollReviewCarousel('left')}
                aria-label="Scroll reviews left"
                className="w-10 h-10 rounded-full bg-white border border-[#8EB69B]/50 shadow-sm flex items-center justify-center text-[#051F20] hover:bg-[#DAF1DE] transition"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollReviewCarousel('right')}
                aria-label="Scroll reviews right"
                className="w-10 h-10 rounded-full bg-white border border-[#8EB69B]/50 shadow-sm flex items-center justify-center text-[#051F20] hover:bg-[#DAF1DE] transition"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div
            ref={reviewCarouselRef}
            className="flex gap-5 overflow-x-auto scroll-smooth pb-2 no-scrollbar"
          >
            {REVIEWS.map((rev) => (
              <div
                key={rev.author}
                className="shrink-0 w-[290px] sm:w-[330px] rounded-2xl bg-white border border-[#8EB69B]/35 p-6 flex flex-col justify-between gap-5 shadow-[0_4px_18px_rgba(5,31,32,0.03)] hover:border-[#163832] transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} size={12} className="fill-[#163832] text-[#163832]" />
                      ))}
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#163832] bg-[#DAF1DE] px-2.5 py-0.5 rounded-full">
                      Verified
                    </span>
                  </div>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
                  >
                    “{rev.quote}”
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-[#DAF1DE]">
                  <div className="w-9 h-9 rounded-full bg-[#DAF1DE] text-[#051F20] text-xs font-bold flex items-center justify-center shrink-0">
                    {rev.initials}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#051F20]">{rev.author}</div>
                    <div className="text-[11px] text-[#235347]">{rev.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CLOSING SUSTAINABILITY & CRAFT STATEMENT */}
      <section className="py-16 px-4 sm:px-8 max-w-[1100px] mx-auto text-center space-y-7">
        <div className="flex items-center justify-center gap-3 max-w-lg mx-auto">
          <img
            src="/images/project-chair.jpg"
            alt="Sculptural Chair"
            className="w-28 h-20 sm:w-32 sm:h-24 rounded-2xl object-cover border border-[#8EB69B]/40 -rotate-3 shadow-md"
          />
          <img
            src="/images/project-living.jpg"
            alt="Architectural Living"
            className="w-32 h-24 sm:w-40 sm:h-28 rounded-2xl object-cover border border-[#8EB69B]/40 shadow-lg z-10"
          />
          <img
            src="/images/project-bonsai.jpg"
            alt="Botanical Object"
            className="w-28 h-20 sm:w-32 sm:h-24 rounded-2xl object-cover border border-[#8EB69B]/40 rotate-3 shadow-md"
          />
        </div>

        <p
          className="text-xl sm:text-2xl font-normal leading-relaxed max-w-2xl mx-auto"
          style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
        >
          Discover our commitment to{' '}
          <span
            className="italic font-serif font-semibold"
            style={{ color: '#163832', WebkitTextFillColor: '#163832' }}
          >
            sustainable materials
          </span>
          , low-impact 3D fabrication, and{' '}
          <span
            className="italic font-serif font-semibold"
            style={{ color: '#163832', WebkitTextFillColor: '#163832' }}
          >
            architectural craft
          </span>{' '}
          — all created for timeless spaces.
        </p>
      </section>
    </div>
  );
}
