'use client';

import React, { useState, useMemo } from 'react';
import {
  Heart,
  ShoppingBag,
  Search,
  Star,
  X,
  Plus,
  Minus,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { Product } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import StoreDrawers from '@/components/StoreDrawers';

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export default function StoreSection() {
  const {
    products,
    categories,
    cart,
    wishlist,
    cartCount,
    wishlistCount,
    cartSubtotal,
    openCart,
    openWishlist,
    openProduct,
    addToCart,
    updateCartQty,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [onlyWishlist, setOnlyWishlist] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (onlyWishlist && !wishlist.includes(p.id)) return false;
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (q) {
        const hay = `${p.name} ${p.subtitle} ${p.code} ${p.category} ${p.material} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, activeCategory, searchQuery, sortBy, onlyWishlist, wishlist]);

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

  return (
    <>
      <div
        className="combined-page bg-white text-[#051F20]"
        id="products"
        data-react-store="true"
        hidden
        aria-hidden="true"
      >
        {/* STORE HERO */}
        <section className="pt-28 pb-12 px-4 sm:px-8 max-w-[1440px] mx-auto bg-white">
          <div className="relative rounded-3xl border border-[#8EB69B]/40 bg-gradient-to-br from-[#FFFFFF] via-[#F7FBF8] to-[#DAF1DE]/55 p-6 sm:p-10 lg:p-12 overflow-hidden shadow-[0_20px_60px_rgba(5,31,32,0.06)]">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#DAF1DE] rounded-full blur-3xl opacity-70 pointer-events-none" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#DAF1DE] border border-[#8EB69B]/60 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#163832]">
                  <span className="w-2 h-2 rounded-full bg-[#163832] animate-pulse" />
                  FormKalp Object Maison · New Delhi
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#051F20] leading-[1.05]">
                  Sculptural Objects for{' '}
                  <span className="italic font-serif font-normal text-[#235347]">
                    Modern Spaces
                  </span>
                </h1>
                <p className="text-[#235347] text-base sm:text-lg max-w-xl leading-relaxed">
                  Architectural luminaires, tactile vessels, and precision-milled desk monoliths —
                  crafted to order at 0.16mm layer resolution with curated finishes.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#fk-store-catalog"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#051F20] text-white text-sm font-semibold hover:bg-[#163832] transition shadow-md shadow-[#051F20]/15"
                  >
                    Explore Collection
                    <ArrowUpRight size={16} />
                  </a>

                  {cartCount > 0 && (
                    <button
                      type="button"
                      onClick={openCart}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#163832] text-white text-sm font-semibold hover:bg-[#0B2B26] transition shadow-lg shadow-[#163832]/20"
                    >
                      <ShoppingBag size={16} />
                      View Cart ({cartCount}) · {formatINR(cartSubtotal)}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={openWishlist}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white border border-[#8EB69B] text-[#051F20] text-sm font-medium hover:bg-[#DAF1DE]/60 transition"
                  >
                    <Heart
                      size={16}
                      className={wishlistCount > 0 ? 'text-[#163832] fill-[#163832]' : 'text-[#235347]'}
                    />
                    Wishlist ({wishlistCount})
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#8EB69B]/35 max-w-md">
                  <div>
                    <div className="text-xl font-semibold text-[#051F20]">{products.length}</div>
                    <div className="text-xs text-[#235347]">Curated Editions</div>
                  </div>
                  <div>
                    <div className="text-xl font-semibold text-[#051F20]">0.16mm</div>
                    <div className="text-xs text-[#235347]">Print Precision</div>
                  </div>
                  <div>
                    <div className="text-xl font-semibold text-[#051F20]">3–5 Days</div>
                    <div className="text-xs text-[#235347]">Studio Dispatch</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-12 gap-3 sm:gap-4 h-[340px] sm:h-[420px]">
                <div className="col-span-7 rounded-2xl overflow-hidden border border-[#8EB69B]/40 relative group shadow-md">
                  <img
                    src="/images/project-living.jpg"
                    alt="FormKalp Architectural Lighting"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#051F20]/85 via-[#051F20]/30 to-transparent">
                    <span className="text-[10px] uppercase tracking-widest text-[#DAF1DE]">
                      Featured Luminaire
                    </span>
                    <div className="text-sm font-medium text-white">Monolith &amp; Origami Series</div>
                  </div>
                </div>
                <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                  <div className="flex-1 rounded-2xl overflow-hidden border border-[#8EB69B]/40 relative group shadow-md">
                    <img
                      src="/images/project-chair.jpg"
                      alt="Sculptural Form"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                    />
                  </div>
                  <div className="flex-1 rounded-2xl overflow-hidden border border-[#8EB69B]/40 relative group shadow-md">
                    <img
                      src="/images/project-bonsai.jpg"
                      alt="Bespoke Decor"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FILTER & CATALOG SECTION */}
        <section id="fk-store-catalog" className="pb-20 px-4 sm:px-8 max-w-[1440px] mx-auto bg-white">
          <div className="space-y-5 mb-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#051F20] tracking-tight">
                  The Collection
                </h2>
                <p className="text-sm text-[#235347] mt-1">
                  Click any object to open its full specification page, select finishes, and add to
                  cart.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOnlyWishlist((prev) => !prev)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition ${
                    onlyWishlist
                      ? 'bg-[#DAF1DE] border-[#163832] text-[#051F20] font-semibold'
                      : 'bg-white border-[#8EB69B]/60 text-[#235347] hover:bg-[#DAF1DE]/40'
                  }`}
                >
                  <Heart size={14} className={onlyWishlist ? 'fill-[#163832] text-[#163832]' : ''} />
                  Wishlisted Only ({wishlistCount})
                </button>

                {cartCount > 0 && (
                  <button
                    type="button"
                    onClick={openCart}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#163832] text-white hover:bg-[#0B2B26] transition shadow-sm"
                  >
                    <ShoppingBag size={14} />
                    View Cart ({cartCount})
                  </button>
                )}
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              {[
                { id: 'all', title: 'All Objects' },
                ...categories,
              ].map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 px-4 py-2.5 text-xs sm:text-sm font-medium border transition ${
                      active
                        ? 'bg-[#051F20] text-white border-[#051F20] shadow-sm'
                        : 'bg-[#F7FBF8] text-[#235347] border-[#8EB69B]/45 hover:bg-[#DAF1DE] hover:text-[#051F20]'
                    }`}
                  >
                    {cat.title}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-[#F7FBF8] border border-[#8EB69B]/45 rounded-2xl p-3">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#235347]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lamps, vessels, desk objects, or SKU..."
                  className="w-full bg-transparent pl-10 pr-9 py-2 text-sm text-[#051F20] placeholder:text-[#235347]/60 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#235347] hover:text-[#051F20]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 px-2 sm:border-l sm:border-[#8EB69B]/40 sm:pl-4">
                <span className="text-xs text-[#235347] whitespace-nowrap font-medium">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'Object' : 'Objects'}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating')
                  }
                  aria-label="Sort products"
                  className="bg-white border border-[#8EB69B]/60 rounded-xl px-3 py-2 text-xs text-[#051F20] font-medium focus:outline-none focus:border-[#163832]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-[#8EB69B]/45 bg-[#F7FBF8] p-12 text-center space-y-4">
              <p className="text-[#235347] text-base">
                No objects match your current filter or search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setOnlyWishlist(false);
                }}
                className="px-5 py-2.5 rounded-full bg-[#051F20] text-white text-xs font-semibold hover:bg-[#163832] transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const wished = isWishlisted(product.id);
                const cartEntry = cart.find((item) => item.productId === product.id);
                const cardQty = cart
                  .filter((item) => item.productId === product.id)
                  .reduce((sum, item) => sum + item.qty, 0);

                return (
                  <article
                    key={product.id}
                    onClick={() => openProduct(product.id)}
                    className="group cursor-pointer rounded-2xl border border-[#8EB69B]/40 bg-white hover:border-[#163832] transition duration-300 overflow-hidden flex flex-col shadow-[0_6px_24px_rgba(5,31,32,0.05)] hover:shadow-[0_18px_42px_rgba(5,31,32,0.1)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#F3F8F4]">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#051F20]/45 via-transparent to-transparent pointer-events-none" />

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product.id, product.name);
                        }}
                        aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                        className={`absolute top-3 right-3 w-10 h-10 rounded-xl backdrop-blur-md border flex items-center justify-center transition ${
                          wished
                            ? 'bg-[#163832]/85 border-[#163832] text-white shadow-md'
                            : 'bg-white/35 border-white/55 text-[#051F20] hover:bg-white/60 shadow-sm'
                        }`}
                      >
                        <Heart size={16} className={wished ? 'fill-white' : ''} />
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3 bg-white">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-semibold text-[#051F20] group-hover:text-[#163832] transition line-clamp-2">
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
              })}
            </div>
          )}

          {/* Katha Custom Studio Banner */}
          <div className="mt-14 rounded-3xl border border-[#8EB69B]/50 bg-gradient-to-r from-[#DAF1DE]/70 via-[#F4FAF5] to-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#163832] font-semibold">
                <Sparkles size={14} />
                Realtime 3D Studio
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#051F20]">
                Want to Design Your Own Lithophane Lamp?
              </h3>
              <p className="text-sm text-[#235347]">
                Launch FormLab Katha Studio to customise shade geometry, lighting temperature, and
                3D patterns in real time.
              </p>
            </div>
            <a
              href="#formlab"
              data-open-page="formlab"
              data-open-tab="katha"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#051F20] text-white text-sm font-semibold hover:bg-[#163832] transition"
            >
              Open FormLab Katha ↗
            </a>
          </div>
        </section>
      </div>

      <StoreDrawers />
    </>
  );
}
