'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  MapPin,
  Tag,
  CreditCard,
  ShieldCheck,
  Check,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStore, OrderRecord } from '@/context/StoreContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StoreDrawers from '@/components/StoreDrawers';
import AccountModals from '@/components/AccountModals';

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    coupons,
    appliedCoupon,
    applyCouponCode,
    removeAppliedCoupon,
    addresses,
    addAddress,
    user,
    placeOrder,
  } = useStore();

  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [recipient, setRecipient] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [saveAddress, setSaveAddress] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [isPaying, setIsPaying] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [addressError, setAddressError] = useState('');

  useEffect(() => {
    const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
    if (defaultAddr) setSelectedAddressId(defaultAddr.id);
    if (user) {
      setRecipient(user.name);
      setPhone(user.phone);
    }
  }, [addresses, user]);

  const publicCoupons = useMemo(() => coupons.filter((c) => c.active), [coupons]);

  const handleApplyCoupon = (code: string) => {
    const res = applyCouponCode(code);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setAddressError('');

    if (selectedAddressId === 'new') {
      if (!recipient.trim() || !phone.trim() || !line1.trim() || !city.trim() || !pincode.trim()) {
        setAddressError('Please fill in all required delivery address fields.');
        return;
      }
      if (saveAddress) {
        addAddress({
          label: 'Home',
          recipient: recipient.trim(),
          phone: phone.trim(),
          line1: line1.trim(),
          city: city.trim(),
          state: stateName.trim() || 'Delhi',
          pincode: pincode.trim(),
          isDefault: addresses.length === 0,
        });
      }
    }

    setIsPaying(true);
    setTimeout(() => {
      const order = placeOrder();
      setIsPaying(false);
      if (order) {
        setConfirmedOrder(order);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 650);
  };

  return (
    <div className="min-h-screen bg-[#F7FBF8] text-[#051F20] flex flex-col">
      <Header />

      <main
        id="main-content"
        className="flex-1 w-full max-w-[1220px] mx-auto px-6 sm:px-10 pt-[96px] pb-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 border-b border-[#DAF1DE]">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#235347] mb-1">
              <Link href="/" className="hover:text-[#051F20] transition">
                Home
              </Link>
              <span className="text-[#8EB69B]">/</span>
              <span className="text-[#051F20] font-semibold">Checkout</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#051F20]">Secure Checkout</h1>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs font-semibold text-[#051F20] hover:bg-[#DAF1DE] transition"
          >
            <ArrowLeft size={14} />
            Continue Shopping
          </Link>
        </div>

        {/* ORDER CONFIRMED STATE */}
        {confirmedOrder ? (
          <div className="max-w-xl mx-auto my-8 p-8 sm:p-10 rounded-3xl bg-white border border-[#8EB69B]/50 shadow-sm text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center">
              <Check size={32} strokeWidth={2.5} />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-semibold text-[#051F20]">Order Confirmed!</h2>
              <p className="text-sm text-[#235347]">
                Thank you for collecting with FormKalp. Your objects have entered our studio queue.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] text-xs space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-[#235347]">Order ID</span>
                <strong className="font-mono text-[#051F20]">{confirmedOrder.id}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#235347]">Tracking Code</span>
                <strong className="font-mono text-[#051F20]">{confirmedOrder.trackingCode}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#235347]">Amount Paid</span>
                <strong className="text-[#051F20] tabular-nums">
                  {formatINR(confirmedOrder.total ?? confirmedOrder.subtotal)}
                </strong>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link
                href="/profile?tab=orders"
                className="px-6 py-3 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-sm font-semibold transition"
              >
                Track My Order →
              </Link>
              <Link
                href="/"
                className="px-6 py-3 rounded-xl bg-white border border-[#8EB69B]/60 text-[#051F20] text-sm font-semibold hover:bg-[#DAF1DE]/40 transition"
              >
                Back to Store
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="max-w-lg mx-auto my-12 p-10 rounded-3xl bg-white border border-[#DAF1DE] text-center space-y-4">
            <ShoppingBag size={42} className="mx-auto text-[#8EB69B]" />
            <h2 className="text-xl font-semibold text-[#051F20]">Your cart is empty</h2>
            <p className="text-sm text-[#235347]">
              Add objects to your cart to proceed to checkout.
            </p>
            <Link
              href="/#products"
              className="inline-flex px-6 py-3 rounded-xl bg-[#163832] text-white text-sm font-semibold"
            >
              Browse Objects
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePay} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: Address & Payment */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Delivery Address */}
              <div className="rounded-3xl bg-white border border-[#DAF1DE] p-6 sm:p-7 shadow-sm space-y-5">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center">
                    <MapPin size={16} />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-[#051F20]">Delivery Address</h2>
                    <p className="text-xs text-[#235347]">
                      Choose a saved address or enter a new shipping destination.
                    </p>
                  </div>
                </div>

                {addresses.length > 0 && (
                  <div className="space-y-2.5">
                    {addresses.map((addr) => {
                      const active = selectedAddressId === addr.id;
                      return (
                        <label
                          key={addr.id}
                          className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition ${
                            active
                              ? 'bg-[#F7FBF8] border-[#163832] ring-1 ring-[#163832]/20'
                              : 'bg-white border-[#DAF1DE] hover:border-[#8EB69B]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="checkoutAddress"
                            checked={active}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="mt-1 accent-[#163832]"
                          />
                          <div className="text-xs flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[#051F20]">{addr.label}</span>
                              {addr.isDefault && (
                                <span className="px-2 py-0.5 rounded-full bg-[#DAF1DE] text-[#163832] text-[10px] font-semibold">
                                  Default
                                </span>
                              )}
                            </div>
                            <div className="text-[#051F20] mt-0.5">{addr.recipient}</div>
                            <div className="text-[#235347] mt-0.5">
                              {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
                            </div>
                            <div className="text-[#235347]/80 mt-0.5">{addr.phone}</div>
                          </div>
                        </label>
                      );
                    })}

                    <label
                      className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition ${
                        selectedAddressId === 'new'
                          ? 'bg-[#F7FBF8] border-[#163832]'
                          : 'bg-white border-[#DAF1DE] hover:border-[#8EB69B]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="checkoutAddress"
                        checked={selectedAddressId === 'new'}
                        onChange={() => setSelectedAddressId('new')}
                        className="accent-[#163832]"
                      />
                      <span className="text-xs font-semibold text-[#051F20]">
                        + Add a New Delivery Address
                      </span>
                    </label>
                  </div>
                )}

                {selectedAddressId === 'new' && (
                  <div className="space-y-3.5 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={recipient}
                          onChange={(e) => setRecipient(e.target.value)}
                          placeholder="Aryan Nair"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98110 24501"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={line1}
                        onChange={(e) => setLine1(e.target.value)}
                        placeholder="House / Flat, Street, Landmark"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="New Delhi"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                          State *
                        </label>
                        <input
                          type="text"
                          required
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="Delhi"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                          Pincode *
                        </label>
                        <input
                          type="text"
                          required
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          placeholder="110016"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-[#235347] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveAddress}
                        onChange={(e) => setSaveAddress(e.target.checked)}
                        className="accent-[#163832]"
                      />
                      Save this address to my profile
                    </label>
                  </div>
                )}

                {addressError && (
                  <p className="text-xs font-medium text-rose-600">{addressError}</p>
                )}
              </div>

              {/* 2. Payment Method */}
              <div className="rounded-3xl bg-white border border-[#DAF1DE] p-6 sm:p-7 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center">
                    <CreditCard size={16} />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-[#051F20]">Payment Method</h2>
                    <p className="text-xs text-[#235347]">Choose how you would like to pay.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      { id: 'upi', title: 'UPI / QR Code', sub: 'GPay, PhonePe, Paytm' },
                      { id: 'card', title: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay' },
                      { id: 'netbanking', title: 'Net Banking', sub: 'All major Indian banks' },
                      { id: 'cod', title: 'Cash on Delivery', sub: 'Pay when delivered' },
                    ] as const
                  ).map((m) => {
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`text-left p-4 rounded-2xl border transition ${
                          active
                            ? 'bg-[#F7FBF8] border-[#163832] ring-1 ring-[#163832]/20'
                            : 'bg-white border-[#DAF1DE] hover:border-[#8EB69B]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-[#051F20]">{m.title}</span>
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              active ? 'border-[#163832] bg-[#163832]' : 'border-[#8EB69B]'
                            }`}
                          >
                            {active && <Check size={10} className="text-white" />}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#235347] mt-0.5">{m.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: Order Summary + Coupons + Pay Button */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-[88px]">
              {/* Order Summary */}
              <div className="rounded-3xl bg-white border border-[#DAF1DE] p-6 shadow-sm space-y-5">
                <h2 className="text-lg font-semibold text-[#051F20]">
                  Order Summary ({cart.reduce((s, i) => s + i.qty, 0)})
                </h2>

                <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1 no-scrollbar">
                  {cart.map((item) => (
                    <div key={item.key} className="flex items-center gap-3.5">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover border border-[#DAF1DE] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-[#051F20] truncate">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-[#235347] truncate">
                          {item.colorName} · {item.sizeName} · Qty {item.qty}
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-[#051F20] tabular-nums">
                        {formatINR(item.unitPrice * item.qty)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Apply Coupon */}
                <div className="pt-4 border-t border-[#DAF1DE] space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#051F20]">
                    <Tag size={14} className="text-[#163832]" />
                    Apply Coupon
                  </div>

                  {appliedCoupon ? (
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#DAF1DE] border border-[#8EB69B] text-xs">
                      <span className="font-semibold text-[#051F20]">
                        <span className="font-mono">{appliedCoupon.code}</span> applied (−
                        {formatINR(cartDiscount)})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removeAppliedCoupon();
                          setCouponFeedback(null);
                        }}
                        className="text-[#163832] font-semibold hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter coupon code"
                        className="flex-1 px-3.5 py-2 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/60 text-xs uppercase font-mono focus:outline-none focus:border-[#163832]"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon(couponInput)}
                        className="px-4 py-2 rounded-xl bg-[#051F20] hover:bg-[#163832] text-white text-xs font-semibold transition"
                      >
                        Apply
                      </button>
                    </div>
                  )}

                  {couponFeedback && !appliedCoupon && (
                    <div
                      className={`text-[11px] font-medium ${
                        couponFeedback.ok ? 'text-[#163832]' : 'text-rose-600'
                      }`}
                    >
                      {couponFeedback.message}
                    </div>
                  )}

                  {/* Public Coupons List */}
                  {publicCoupons.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#235347] flex items-center gap-1">
                        <Sparkles size={11} className="text-[#163832]" />
                        Available Public Coupons
                      </div>
                      <div className="space-y-2">
                        {publicCoupons.map((c) => {
                          const isApplied = appliedCoupon?.id === c.id;
                          const eligible = cartSubtotal >= c.minOrder;
                          return (
                            <div
                              key={c.id}
                              className={`flex items-center justify-between gap-2 p-3 rounded-xl border border-dashed text-xs transition ${
                                isApplied
                                  ? 'bg-[#DAF1DE]/60 border-[#163832]'
                                  : 'bg-[#F7FBF8] border-[#8EB69B]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="font-mono font-bold text-[#051F20]">{c.code}</div>
                                <div className="text-[11px] text-[#235347]">
                                  {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`} · Min
                                  order {formatINR(c.minOrder)}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={isApplied || !eligible}
                                onClick={() => handleApplyCoupon(c.code)}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 transition ${
                                  isApplied
                                    ? 'bg-[#163832] text-white'
                                    : eligible
                                    ? 'bg-white border border-[#163832] text-[#163832] hover:bg-[#163832] hover:text-white'
                                    : 'bg-[#F4F7F4] text-[#235347]/50 border border-[#DAF1DE] cursor-not-allowed'
                                }`}
                              >
                                {isApplied ? 'Applied' : 'Apply'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Totals */}
                <div className="pt-4 border-t border-[#DAF1DE] space-y-2 text-xs">
                  <div className="flex justify-between text-[#235347]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
                  </div>
                  {cartDiscount > 0 && (
                    <div className="flex justify-between text-[#163832] font-semibold">
                      <span>Coupon Discount</span>
                      <span className="tabular-nums">−{formatINR(cartDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#235347]">
                    <span className="inline-flex items-center gap-1">
                      <Truck size={12} className="text-[#163832]" /> Shipping
                    </span>
                    <span className="text-[#163832] font-semibold">Complimentary</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-[#051F20] pt-2.5 border-t border-[#DAF1DE]">
                    <span>Total Payable</span>
                    <span className="tabular-nums">{formatINR(cartTotal)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isPaying}
                  className="w-full py-3.5 rounded-xl bg-[#163832] hover:bg-[#0B2B26] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-[#163832]/20"
                >
                  <ShieldCheck size={17} />
                  {isPaying
                    ? 'Processing Payment...'
                    : `Pay ${formatINR(cartTotal)} →`}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>

      <Footer />
      <StoreDrawers />
      <AccountModals />
    </div>
  );
}
