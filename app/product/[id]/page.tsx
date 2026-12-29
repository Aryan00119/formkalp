'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Star,
  Plus,
  Minus,
  Check,
  Layers,
  Clock,
  Truck,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { Product } from '@/data/products';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StoreDrawers from '@/components/StoreDrawers';
import AccountModals from '@/components/AccountModals';

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export default function SingleProductPage() {
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id || '';
  const productId = decodeURIComponent(rawId);

  const {
    products,
    cart,
    cartCount,
    user,
    openCart,
    openProduct,
    openAuth,
    addToCart,
    updateCartQty,
    toggleWishlist,
    isWishlisted,
    submitCustomRequest,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.id === productId) || products[0],
    [products, productId]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [detailTab, setDetailTab] = useState<'specs' | 'materials' | 'shipping'>('specs');

  // Custom design upload state
  const [customDesignImg, setCustomDesignImg] = useState('');
  const [customDesignFileName, setCustomDesignFileName] = useState('');
  const [customInstructions, setCustomInstructions] = useState('');
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [submittingCustom, setSubmittingCustom] = useState(false);
  const [customSubmitted, setCustomSubmitted] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomName(user.name);
      setCustomEmail(user.email);
      setCustomPhone(user.phone);
    }
  }, [user]);

  const handleCustomDesignFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomDesignFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomDesignImg(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitCustomDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    const email = (user?.email || customEmail).trim();
    if (!email) {
      openAuth('login');
      return;
    }
    setSubmittingCustom(true);
    const created = await submitCustomRequest({
      productId: product.id,
      productName: product.name,
      productImage: product.image,
      customerName: (user?.name || customName || 'Collector').trim(),
      customerEmail: email,
      customerPhone: (user?.phone || customPhone || '').trim(),
      designImage: customDesignImg,
      designFileName: customDesignFileName || 'custom-design',
      instructions: customInstructions.trim(),
    });
    setSubmittingCustom(false);
    if (created) {
      setCustomSubmitted(true);
      setCustomDesignImg('');
      setCustomDesignFileName('');
      setCustomInstructions('');
    }
  };

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedColorIdx(0);
    setSelectedSizeIdx(0);
    setQty(1);
    setJustAdded(false);
    setDetailTab('specs');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [product?.id]);

  const relatedProducts = useMemo(
    () => products.filter((p) => p.id !== product?.id).slice(0, 4),
    [products, product?.id]
  );

  if (!product) {
    return (
      <div className="min-h-screen bg-white text-[#051F20] flex flex-col items-center justify-center p-8">
        <p className="text-lg font-semibold">Product not found.</p>
        <Link
          href="/"
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#163832] text-white text-xs font-semibold"
        >
          Return to Storefront
        </Link>
      </div>
    );
  }

  const hasColors = (product.hasColorOptions ?? product.colors.length > 0) && product.colors.length > 0;
  const hasSizes = (product.hasSizeOptions ?? product.sizes.length > 0) && product.sizes.length > 0;
  const activeColor = hasColors
    ? product.colors[selectedColorIdx] || product.colors[0]
    : { name: 'Standard', hex: '#163832', finish: 'Standard', priceDelta: 0 };
  const activeSize = hasSizes
    ? product.sizes[selectedSizeIdx] || product.sizes[0]
    : { name: 'Standard', dimensions: 'Standard Dimensions', priceDelta: 0 };
  const computedPrice =
    product.basePrice + (activeColor?.priceDelta || 0) + (activeSize?.priceDelta || 0);
  const wished = isWishlisted(product.id);

  const matchingCartKey = `${product.id}__${activeColor.name}__${activeSize.name}`;
  const matchingCartItem = cart.find((item) => item.key === matchingCartKey);

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      code: product.code,
      image: product.image,
      colorName: activeColor.name,
      colorHex: activeColor.hex,
      sizeName: activeSize.name,
      sizeDimensions: activeSize.dimensions,
      unitPrice: computedPrice,
      qty,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleQuickAddRelated = (e: React.MouseEvent, rel: Product) => {
    e.stopPropagation();
    const defaultColor = rel.colors[0];
    const defaultSize = rel.sizes[0];
    const price =
      rel.basePrice + (defaultColor?.priceDelta || 0) + (defaultSize?.priceDelta || 0);
    addToCart({
      productId: rel.id,
      name: rel.name,
      code: rel.code,
      image: rel.image,
      colorName: defaultColor.name,
      colorHex: defaultColor.hex,
      sizeName: defaultSize.name,
      sizeDimensions: defaultSize.dimensions,
      unitPrice: price,
      qty: 1,
    });
  };

  return (
    <div className="min-h-screen bg-white text-[#051F20] flex flex-col">
      <Header />

      <main
        id="main-content"
        className="flex-1 w-full max-w-[1220px] mx-auto px-6 sm:px-10 pt-[96px] pb-24"
      >
        {/* Breadcrumb & Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 border-b border-[#DAF1DE]">
          <nav className="flex items-center gap-2 text-xs text-[#235347]">
            <Link href="/" className="hover:text-[#051F20] transition">
              Home
            </Link>
            <span className="text-[#8EB69B]">/</span>
            <Link href="/#products" className="hover:text-[#051F20] capitalize transition">
              {product.category}
            </Link>
            <span className="text-[#8EB69B]">/</span>
            <span className="text-[#051F20] font-semibold">{product.name}</span>
          </nav>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-xs font-semibold text-[#051F20] hover:bg-[#DAF1DE] transition"
          >
            <ArrowLeft size={14} />
            Back to Store
          </Link>
        </div>

        {/* 2-COLUMN BALANCED PRODUCT STAGE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Proportioned Above-the-Fold Gallery */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="relative aspect-[4/3] max-h-[470px] w-full rounded-3xl overflow-hidden bg-[#F4F7F4] border border-[#8EB69B]/35 shadow-[0_18px_45px_rgba(5,31,32,0.08)]">
              <img
                src={product.gallery[activeImageIdx] || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {/* Square Glass Wishlist Button */}
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`absolute top-4 right-4 w-10 h-10 rounded-xl backdrop-blur-md border flex items-center justify-center transition ${
                  wished
                    ? 'bg-[#163832]/90 border-[#163832] text-white shadow-md'
                    : 'bg-white/55 border-white/75 text-[#051F20] hover:bg-white/85 shadow-sm'
                }`}
              >
                <Heart size={17} className={wished ? 'fill-white' : ''} />
              </button>

              <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-md border border-[#8EB69B]/40 text-[11px] font-semibold text-[#051F20] shadow-sm">
                {product.precision}
              </div>
            </div>

            {product.gallery.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
                {product.gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-[76px] h-[64px] rounded-xl overflow-hidden border-2 transition shrink-0 ${
                      activeImageIdx === idx
                        ? 'border-[#163832] shadow-sm'
                        : 'border-[#DAF1DE] opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Compact Trust Pills */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#F7FBF8] border border-[#DAF1DE] text-[11px] font-medium text-[#051F20]">
                <Truck size={14} className="text-[#163832] shrink-0" />
                <span>Free Shipping</span>
              </div>
              <div className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#F7FBF8] border border-[#DAF1DE] text-[11px] font-medium text-[#051F20]">
                <Layers size={14} className="text-[#163832] shrink-0" />
                <span>0.16mm Detail</span>
              </div>
              <div className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#F7FBF8] border border-[#DAF1DE] text-[11px] font-medium text-[#051F20]">
                <ShieldCheck size={14} className="text-[#163832] shrink-0" />
                <span>Made in Delhi</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Crisp Product Configurator */}
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-end gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DAF1DE] text-[11px] font-semibold text-[#051F20]">
                  <Star size={12} className="fill-[#163832] text-[#163832]" />
                  {product.rating.toFixed(1)}
                  <span className="font-normal text-[#235347]">({product.reviewsCount})</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-[36px] font-semibold tracking-tight leading-[1.1] text-[#051F20]">
                {product.name}
              </h1>
            </div>

            {/* Price & Dispatch */}
            <div className="flex items-center justify-between gap-4 py-3.5 border-y border-[#DAF1DE]">
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-bold text-[#051F20] tabular-nums">
                  {formatINR(computedPrice)}
                </span>
                <span className="text-[11px] text-[#235347]">incl. taxes</span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#163832]">
                <Clock size={13} />
                Ships in {product.leadTime}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#235347]">{product.description}</p>

            {/* Color Finish — Pure color circles (only when enabled) */}
            {hasColors && (
              <div className="space-y-2.5">
                <div className="flex items-center text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[#235347]">
                    Color Finish
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {product.colors.map((color, idx) => {
                    const selected = idx === selectedColorIdx;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        title={color.name}
                        aria-label={color.name}
                        onClick={() => setSelectedColorIdx(idx)}
                        className={`w-9 h-9 rounded-full border transition-all duration-150 ${
                          selected
                            ? 'ring-2 ring-[#163832] ring-offset-2 border-[#051F20]/30 scale-105'
                            : 'border-[#051F20]/20 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size (only when enabled) */}
            {hasSizes && (
              <div className="space-y-2.5">
                <div className="flex items-center text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[#235347]">
                    Size
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {product.sizes.map((size, idx) => {
                    const selected = idx === selectedSizeIdx;
                    return (
                      <button
                        key={size.name}
                        type="button"
                        onClick={() => setSelectedSizeIdx(idx)}
                        className={`px-5 py-2.5 rounded-xl border text-xs font-semibold transition ${
                          selected
                            ? 'bg-[#051F20] text-white border-[#051F20] shadow-sm'
                            : 'bg-[#F7FBF8] text-[#051F20] border-[#8EB69B]/45 hover:border-[#163832]'
                        }`}
                      >
                        {size.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Purchase Actions */}
            <div className="space-y-2.5 pt-1">
              {matchingCartItem ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    style={{ height: '48px', minHeight: '48px' }}
                    className="w-full rounded-xl bg-[#051F20] text-white flex items-center justify-between px-3 fk-added-pop"
                  >
                    <button
                      type="button"
                      onClick={() => updateCartQty(matchingCartItem.key, -1)}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="text-sm font-semibold tabular-nums">
                      {matchingCartItem.qty} in Cart
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(matchingCartItem.key, 1)}
                      aria-label="Increase quantity"
                      className="w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={openCart}
                    style={{ height: '48px', minHeight: '48px' }}
                    className="w-full rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <ShoppingBag size={16} />
                    View Cart ({cartCount}) →
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div
                    style={{ height: '48px', minHeight: '48px' }}
                    className="inline-flex items-center rounded-xl border border-[#8EB69B]/60 bg-[#F7FBF8] px-1.5 shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#DAF1DE] text-[#051F20]"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold text-[#051F20]">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(99, q + 1))}
                      aria-label="Increase quantity"
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#DAF1DE] text-[#051F20]"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    style={{ height: '48px', minHeight: '48px' }}
                    className="flex-1 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-sm font-semibold flex items-center justify-center gap-2 transition shadow-md shadow-[#163832]/15 active:scale-[0.99]"
                  >
                    {justAdded ? (
                      <>
                        <Check size={16} />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={16} />
                        Add to Cart · {formatINR(computedPrice * qty)}
                      </>
                    )}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                className={`w-full py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  wished
                    ? 'bg-[#DAF1DE] border-[#163832] text-[#051F20]'
                    : 'bg-white border-[#8EB69B]/50 text-[#235347] hover:bg-[#F7FBF8] hover:text-[#051F20]'
                }`}
              >
                <Heart size={14} className={wished ? 'fill-[#163832] text-[#163832]' : ''} />
                {wished ? 'Saved in Your Wishlist' : 'Save to Wishlist'}
              </button>
            </div>

            {/* Interactive Details Tabs */}
            <div className="rounded-2xl border border-[#DAF1DE] bg-[#F7FBF8] overflow-hidden mt-2">
              <div className="grid grid-cols-3 border-b border-[#DAF1DE] bg-white">
                {(
                  [
                    { id: 'specs', label: 'Specifications' },
                    { id: 'materials', label: 'Materials & Care' },
                    { id: 'shipping', label: 'Shipping' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDetailTab(t.id)}
                    className={`py-2.5 text-xs font-semibold transition border-b-2 ${
                      detailTab === t.id
                        ? 'border-[#163832] text-[#051F20] bg-[#F7FBF8]'
                        : 'border-transparent text-[#235347] hover:text-[#051F20]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-4 text-xs space-y-2 text-[#235347]">
                {detailTab === 'specs' && (
                  <>
                    <div className="flex justify-between gap-4">
                      <span>Dimensions</span>
                      <strong className="text-[#051F20]">{activeSize.dimensions}</strong>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span>Layer Precision</span>
                      <strong className="text-[#051F20]">{product.precision}</strong>
                    </div>
                    {hasColors && (
                      <div className="flex justify-between gap-4">
                        <span>Selected Finish</span>
                        <strong className="text-[#051F20]">
                          {activeColor.name} ({activeColor.finish}) · {activeColor.hex}
                        </strong>
                      </div>
                    )}
                    {product.specifications && (
                      <div className="pt-2 border-t border-[#DAF1DE] whitespace-pre-line text-[#051F20]">
                        {product.specifications}
                      </div>
                    )}
                  </>
                )}

                {detailTab === 'materials' && (
                  <>
                    <div>
                      <strong className="text-[#051F20]">Composition:</strong> {product.material}
                    </div>
                    <div>
                      <strong className="text-[#051F20]">Care:</strong> Wipe gently with a dry
                      microfiber cloth. Keep away from direct flame or temperatures above 55°C.
                    </div>
                  </>
                )}

                {detailTab === 'shipping' && (
                  <>
                    <div>
                      <strong className="text-[#051F20]">Studio Dispatch:</strong> Printed and
                      hand-finished to order in {product.leadTime} at our New Delhi studio.
                    </div>
                    <div>
                      <strong className="text-[#051F20]">Delivery:</strong> Complimentary insured
                      pan-India express courier with live tracking in your Profile.
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* CUSTOM DESIGN REQUEST SECTION (Shown only if product accepts custom design) */}
        {product.acceptCustomDesign && (
          <section className="mt-14 rounded-3xl bg-[#F7FBF8] border border-[#8EB69B]/55 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DAF1DE] text-[#163832] text-[10px] font-semibold uppercase tracking-widest mb-2">
                  <Sparkles size={11} />
                  Bespoke Studio Option
                </div>
                <h2 className="text-2xl font-semibold text-[#051F20]">
                  Want Custom Design? Upload your Design.
                </h2>
                <p className="text-sm text-[#235347] mt-1">
                  Share your artwork or reference design along with special instructions. Our team will review and send your quote in your Profile&apos;s Approvals tab.
                </p>
              </div>
              {customSubmitted && (
                <Link
                  href="/profile?tab=approvals"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#163832] text-white text-xs font-semibold hover:bg-[#0B2B26] transition"
                >
                  View in Profile Approvals →
                </Link>
              )}
            </div>

            {customSubmitted ? (
              <div className="p-6 rounded-2xl bg-white border border-[#8EB69B]/60 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center shrink-0">
                    <Check size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#051F20]">
                      Design submitted for approval!
                    </div>
                    <div className="text-xs text-[#235347]">
                      Track status and confirm your quote in Profile → Approvals.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomSubmitted(false)}
                  className="px-4 py-2 rounded-xl border border-[#8EB69B]/60 text-xs font-semibold text-[#051F20] hover:bg-[#F7FBF8]"
                >
                  Submit Another
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitCustomDesign}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                <div className="lg:col-span-5">
                  <label className="block border-2 border-dashed border-[#8EB69B] rounded-2xl bg-white p-5 text-center cursor-pointer hover:border-[#163832] transition">
                    <input
                      type="file"
                      accept="image/*,.pdf,.svg"
                      onChange={handleCustomDesignFile}
                      className="hidden"
                    />
                    {customDesignImg ? (
                      <div className="space-y-3">
                        <img
                          src={customDesignImg}
                          alt="Uploaded custom design"
                          className="w-full h-44 object-contain rounded-xl bg-[#F7FBF8]"
                        />
                        <div className="text-xs font-semibold text-[#163832] truncate">
                          {customDesignFileName} (click to change)
                        </div>
                      </div>
                    ) : (
                      <div className="py-6 space-y-2">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center">
                          <Upload size={22} />
                        </div>
                        <div className="text-sm font-semibold text-[#051F20]">
                          Click to upload your design
                        </div>
                        <div className="text-xs text-[#235347]">
                          PNG, JPG, SVG or reference photo
                        </div>
                      </div>
                    )}
                  </label>
                </div>

                <div className="lg:col-span-7 space-y-3.5">
                  {!user && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="Your Name *"
                        className="px-3.5 py-2.5 rounded-xl bg-white border border-[#8EB69B]/50 text-sm"
                      />
                      <input
                        type="email"
                        required
                        value={customEmail}
                        onChange={(e) => setCustomEmail(e.target.value)}
                        placeholder="Your Email *"
                        className="px-3.5 py-2.5 rounded-xl bg-white border border-[#8EB69B]/50 text-sm"
                      />
                      <input
                        type="tel"
                        value={customPhone}
                        onChange={(e) => setCustomPhone(e.target.value)}
                        placeholder="Phone (optional)"
                        className="px-3.5 py-2.5 rounded-xl bg-white border border-[#8EB69B]/50 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#235347] mb-1.5">
                      Special Instructions
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={customInstructions}
                      onChange={(e) => setCustomInstructions(e.target.value)}
                      placeholder="Describe preferred dimensions, engraving text, color finish, or any custom adjustments..."
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingCustom}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#163832] hover:bg-[#0B2B26] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <Upload size={15} />
                    {submittingCustom ? 'Submitting...' : 'Submit for Approval →'}
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* RELATED OBJECTS */}
        <section className="mt-20 pt-12 border-t border-[#DAF1DE]">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#235347]">
                <Sparkles size={12} className="inline mr-1 text-[#163832]" />
                Curated Pairings
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#051F20] mt-1">
                You May Also{' '}
                <span className="italic font-serif font-normal text-[#235347]">Collect</span>
              </h2>
            </div>
            <Link
              href="/#products"
              className="text-xs font-semibold text-[#163832] hover:text-[#051F20]"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => {
              const relWished = isWishlisted(rel.id);
              const relCartEntry = cart.find((item) => item.productId === rel.id);
              const relQty = cart
                .filter((item) => item.productId === rel.id)
                .reduce((sum, item) => sum + item.qty, 0);

              return (
                <article
                  key={rel.id}
                  onClick={() => openProduct(rel.id)}
                  className="group cursor-pointer rounded-2xl border border-[#8EB69B]/35 bg-white hover:border-[#163832] transition-all duration-300 overflow-hidden flex flex-col shadow-[0_4px_20px_rgba(5,31,32,0.04)] hover:shadow-[0_18px_40px_rgba(5,31,32,0.1)]"
                >
                  <div className="relative aspect-[4/4] bg-[#F4F7F4] overflow-hidden">
                    <img
                      src={rel.image}
                      alt={rel.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(rel.id, rel.name);
                      }}
                      aria-label={relWished ? 'Remove from wishlist' : 'Save to wishlist'}
                      className={`absolute top-3 right-3 w-10 h-10 rounded-xl backdrop-blur-md border flex items-center justify-center transition ${
                        relWished
                          ? 'bg-[#163832]/85 border-[#163832] text-white'
                          : 'bg-white/45 border-white/65 text-[#051F20] hover:bg-white/75'
                      }`}
                    >
                      <Heart size={16} className={relWished ? 'fill-white' : ''} />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#051F20] line-clamp-2">
                        {rel.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#235347] shrink-0 pt-0.5">
                        <Star size={12} className="fill-[#163832] text-[#163832]" />
                        {rel.rating.toFixed(1)}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <div className="text-base font-semibold text-[#051F20] tabular-nums">
                        {formatINR(rel.basePrice)}
                      </div>

                      {relCartEntry && relQty > 0 ? (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{ height: '42px', minHeight: '42px' }}
                          className="w-full rounded-xl bg-[#051F20] text-white flex items-center justify-between px-2 fk-added-pop"
                        >
                          <button
                            type="button"
                            onClick={() => updateCartQty(relCartEntry.key, -1)}
                            className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-sm font-semibold tabular-nums">{relQty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(relCartEntry.key, 1)}
                            className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => handleQuickAddRelated(e, rel)}
                          style={{ height: '42px', minHeight: '42px' }}
                          className="w-full rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition inline-flex items-center justify-center"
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
        </section>
      </main>

      <Footer />
      <StoreDrawers />
      <AccountModals />
    </div>
  );
}
