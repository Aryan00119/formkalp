'use client';

import React, { useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Check,
} from 'lucide-react';
import { Product } from '@/data/products';
import { useStore } from '@/context/StoreContext';

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export default function StoreDrawers() {
  const router = useRouter();
  const {
    products,
    cart,
    wishlist,
    cartCount,
    wishlistCount,
    cartSubtotal,
    isCartOpen,
    isWishlistOpen,
    toast,
    closeCart,
    closeWishlist,
    openProduct,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    dismissToast,
  } = useStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isCartOpen) closeCart();
        else if (isWishlistOpen) closeWishlist();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, isWishlistOpen, closeCart, closeWishlist]);

  const wishlistedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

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
      {/* CART DRAWER */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[3100] bg-[#051F20]/50 backdrop-blur-sm flex justify-end"
          onClick={closeCart}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
        >
          <aside
            className="w-full max-w-md bg-white border-l border-[#8EB69B]/40 h-full flex flex-col text-[#051F20] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#DAF1DE]">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#235347] font-semibold">
                  FormKalp Store
                </div>
                <h2 className="text-xl font-semibold text-[#051F20]">
                  Your Cart <span className="text-[#235347] text-sm">({cartCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="w-9 h-9 rounded-full bg-[#F7FBF8] hover:bg-[#DAF1DE] text-[#051F20] flex items-center justify-center transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <ShoppingBag size={40} className="mx-auto text-[#8EB69B]" />
                  <p className="text-sm text-[#235347]">Your cart is currently empty.</p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="px-5 py-2.5 rounded-xl bg-[#051F20] text-white text-xs font-semibold hover:bg-[#163832] transition"
                  >
                    Browse Objects
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 p-3.5 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-white border border-[#8EB69B]/30"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#051F20] truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#235347] hover:text-rose-600 transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#235347] mt-1">
                        <span
                          className="w-3 h-3 rounded-full border border-[#051F20]/25 shrink-0"
                          style={{ backgroundColor: item.colorHex }}
                        />
                        <span className="truncate">
                          {item.colorName} · {item.sizeName}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded-xl border border-[#8EB69B]/60 bg-white px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -1)}
                            className="w-6 h-6 flex items-center justify-center text-[#235347] hover:text-[#051F20]"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold text-[#051F20]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, 1)}
                            className="w-6 h-6 flex items-center justify-center text-[#235347] hover:text-[#051F20]"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <div className="text-sm font-semibold text-[#051F20] tabular-nums">
                          {formatINR(item.unitPrice * item.qty)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-[#DAF1DE] bg-[#F7FBF8] space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#235347]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#235347]">
                    <span>Studio Packaging &amp; Insured Shipping</span>
                    <span className="text-[#163832] font-semibold">Complimentary</span>
                  </div>
                  <div className="flex items-center justify-between text-base font-semibold text-[#051F20] pt-2 border-t border-[#DAF1DE]">
                    <span>Total</span>
                    <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="px-4 py-3.5 rounded-xl border border-[#8EB69B] bg-white text-xs font-semibold text-[#235347] hover:bg-[#DAF1DE]/40 transition"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeCart();
                      router.push('/checkout');
                    }}
                    className="flex-1 py-3.5 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-sm font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-[#163832]/20"
                  >
                    Proceed to Checkout
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* WISHLIST DRAWER */}
      {isWishlistOpen && (
        <div
          className="fixed inset-0 z-[3100] bg-[#051F20]/50 backdrop-blur-sm flex justify-end"
          onClick={closeWishlist}
          role="dialog"
          aria-modal="true"
          aria-label="Wishlist"
        >
          <aside
            className="w-full max-w-md bg-white border-l border-[#8EB69B]/40 h-full flex flex-col text-[#051F20] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#DAF1DE]">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#235347] font-semibold">
                  Saved Objects
                </div>
                <h2 className="text-xl font-semibold text-[#051F20]">
                  Your Wishlist <span className="text-[#235347] text-sm">({wishlistCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeWishlist}
                aria-label="Close wishlist"
                className="w-9 h-9 rounded-full bg-[#F7FBF8] hover:bg-[#DAF1DE] text-[#051F20] flex items-center justify-center transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {wishlistedProducts.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <Heart size={40} className="mx-auto text-[#8EB69B]" />
                  <p className="text-sm text-[#235347]">
                    No saved objects yet. Tap the heart icon on any product to save it here.
                  </p>
                </div>
              ) : (
                wishlistedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-4 p-3.5 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE]"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#8EB69B]/30"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#051F20] truncate">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id, product.name)}
                          className="text-[#235347] hover:text-rose-600 transition"
                          aria-label="Remove from wishlist"
                        >
                          <X size={15} />
                        </button>
                      </div>
                      <div className="text-xs text-[#235347] mt-0.5">
                        From {formatINR(product.basePrice)}
                      </div>
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => {
                            closeWishlist();
                            openProduct(product.id);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#051F20] text-white text-[11px] font-semibold hover:bg-[#163832] transition"
                        >
                          View Product
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, product)}
                          className="px-3 py-1.5 rounded-xl bg-[#DAF1DE] border border-[#8EB69B]/60 text-[#051F20] text-[11px] font-semibold hover:bg-[#8EB69B]/40 transition"
                        >
                          + Quick Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {/* FLOATING TOAST WITH VIEW CART ACTION */}
      {toast && (
        <div
          role="status"
          className="fk-toast-in fixed bottom-6 right-6 z-[3200] flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#8EB69B] text-[#051F20] shadow-2xl max-w-sm"
        >
          <div className="w-7 h-7 rounded-full bg-[#DAF1DE] text-[#163832] flex items-center justify-center shrink-0">
            <Check size={14} />
          </div>
          <span className="text-xs font-medium flex-1">{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.();
                dismissToast();
              }}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-[11px] font-semibold transition"
            >
              {toast.actionLabel} →
            </button>
          )}
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-[#235347] hover:text-[#051F20]"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );
}
