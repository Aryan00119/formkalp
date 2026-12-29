'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  User,
  Package,
  Heart,
  MapPin,
  LogOut,
  Check,
  Truck,
  Plus,
  Trash2,
  ArrowUpRight,
  ShoppingBag,
  Download,
  Copy,
  BadgeCheck,
  ArrowLeft,
  Sparkles,
  X,
} from 'lucide-react';
import {
  useStore,
  OrderRecord,
  OrderStage,
  ProfileTab,
  CustomDesignRequest,
} from '@/context/StoreContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StoreDrawers from '@/components/StoreDrawers';
import AccountModals from '@/components/AccountModals';

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

const ORDER_STEPS = ['Confirmed', '3D Printing', 'Finishing', 'Dispatched', 'Delivered'];

const STAGE_BADGE: Record<OrderStage, string> = {
  0: 'Confirmed',
  1: 'In Fabrication',
  2: 'Finishing',
  3: 'In Transit',
  4: 'Delivered',
};

function downloadUserReceipt(order: OrderRecord) {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>FORMKALP Receipt — ${order.id}</title>
<style>
  body { font-family: Inter, Arial, sans-serif; color: #051F20; margin: 40px; line-height: 1.5; }
  .head { display: flex; justify-content: space-between; border-bottom: 2px solid #163832; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { font-size: 20px; font-weight: 700; letter-spacing: 0.14em; color: #163832; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; }
  th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #DAF1DE; font-size: 13px; }
  .totals { max-width: 280px; margin-left: auto; font-size: 14px; }
  .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
  .grand { font-weight: 700; font-size: 17px; border-top: 2px solid #163832; padding-top: 8px; margin-top: 6px; }
</style></head>
<body>
  <div class="head">
    <div><div class="brand">FORMKALP STUDIO</div><div style="font-size:12px;color:#235347;">New Delhi, India</div></div>
    <div style="font-size:12px;text-align:right;"><strong>${order.id}</strong><br/>${order.createdAt}<br/>${order.trackingCode}</div>
  </div>
  <p style="font-size:13px;"><strong>Customer:</strong> ${order.customerName} (${order.customerEmail})<br/><strong>Delivery:</strong> ${order.addressLabel}</p>
  <table><thead><tr><th>Item</th><th>Variation</th><th>Qty</th><th>Total</th></tr></thead>
  <tbody>${order.items
    .map(
      (i) =>
        `<tr><td>${i.name}</td><td>${i.colorName} · ${i.sizeName}</td><td>${i.qty}</td><td>${formatINR(
          i.unitPrice * i.qty
        )}</td></tr>`
    )
    .join('')}</tbody></table>
  <div class="totals">
    <div><span>Subtotal</span><span>${formatINR(order.subtotal)}</span></div>
    ${order.discount > 0 ? `<div><span>Discount</span><span>-${formatINR(order.discount)}</span></div>` : ''}
    <div class="grand"><span>Total</span><span>${formatINR(order.total ?? order.subtotal)}</span></div>
  </div>
</body></html>`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `FORMKALP-Receipt-${order.id}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function ProfileContent() {
  const searchParams = useSearchParams();
  const queryTab = searchParams?.get('tab') as ProfileTab | null;

  const {
    products,
    user,
    orders,
    customRequests,
    addresses,
    wishlist,
    openAuth,
    logoutUser,
    updateUserProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
    openProduct,
    addToCart,
    toggleWishlist,
    orderCustomRequest,
  } = useStore();

  const [activeTab, setActiveTab] = useState<ProfileTab>(
    queryTab && ['overview', 'orders', 'approvals', 'wishlist', 'addresses'].includes(queryTab)
      ? queryTab
      : 'overview'
  );

  // Order Now modal for approved custom designs
  const [orderingRequest, setOrderingRequest] = useState<CustomDesignRequest | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [newOrdRecipient, setNewOrdRecipient] = useState('');
  const [newOrdPhone, setNewOrdPhone] = useState('');
  const [newOrdLine1, setNewOrdLine1] = useState('');
  const [newOrdCity, setNewOrdCity] = useState('');
  const [newOrdState, setNewOrdState] = useState('');
  const [newOrdPincode, setNewOrdPincode] = useState('');
  const [placingCustomOrder, setPlacingCustomOrder] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [copiedTracking, setCopiedTracking] = useState<string | null>(null);

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Studio');
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPincode, setAddrPincode] = useState('');

  useEffect(() => {
    if (queryTab && ['overview', 'orders', 'approvals', 'wishlist', 'addresses'].includes(queryTab)) {
      setActiveTab(queryTab);
    }
  }, [queryTab]);

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditPhone(user.phone);
      setAddrRecipient(user.name);
      setAddrPhone(user.phone);
    }
  }, [user]);

  useEffect(() => {
    if (orders.length > 0 && !expandedOrderId) {
      setExpandedOrderId(orders[0].id);
    }
  }, [orders, expandedOrderId]);

  const wishlistedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  const totalSpent = useMemo(
    () => orders.reduce((s, o) => s + (o.total ?? o.subtotal), 0),
    [orders]
  );
  const latestOrder = orders[0] || null;

  const myRequests = useMemo(() => {
    if (!user) return [];
    const email = user.email.trim().toLowerCase();
    return customRequests.filter((r) => r.customerEmail.trim().toLowerCase() === email);
  }, [customRequests, user]);

  const openOrderModal = (req: CustomDesignRequest) => {
    setOrderingRequest(req);
    const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
    setSelectedAddressId(defaultAddr ? defaultAddr.id : 'new');
    setNewOrdRecipient(user?.name || req.customerName);
    setNewOrdPhone(user?.phone || req.customerPhone);
  };

  const handleConfirmCustomOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderingRequest) return;
    let addressLabel = '';
    if (selectedAddressId === 'new') {
      if (!newOrdLine1.trim() || !newOrdCity.trim() || !newOrdPincode.trim()) return;
      addressLabel = `${newOrdRecipient.trim() || user?.name} · ${newOrdLine1.trim()}, ${newOrdCity.trim()}, ${newOrdState.trim() || 'Delhi'} - ${newOrdPincode.trim()}`;
      addAddress({
        label: 'Custom Order',
        recipient: newOrdRecipient.trim() || user?.name || 'Collector',
        phone: newOrdPhone.trim() || user?.phone || '',
        line1: newOrdLine1.trim(),
        city: newOrdCity.trim(),
        state: newOrdState.trim() || 'Delhi',
        pincode: newOrdPincode.trim(),
        isDefault: addresses.length === 0,
      });
    } else {
      const addr = addresses.find((a) => a.id === selectedAddressId);
      if (!addr) return;
      addressLabel = `${addr.label} · ${addr.line1}, ${addr.city} - ${addr.pincode}`;
    }

    setPlacingCustomOrder(true);
    await orderCustomRequest(orderingRequest, addressLabel);
    setPlacingCustomOrder(false);
    setOrderingRequest(null);
    setActiveTab('orders');
  };

  const tabs: { id: ProfileTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <User size={16} /> },
    { id: 'orders', label: 'Orders & Track', icon: <Package size={16} />, count: orders.length },
    { id: 'approvals', label: 'Approvals', icon: <Sparkles size={16} />, count: myRequests.length },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart size={16} />, count: wishlist.length },
    { id: 'addresses', label: 'Addresses', icon: <MapPin size={16} />, count: addresses.length },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: editName.trim() || user?.name,
      phone: editPhone.trim() || user?.phone,
    });
    setEditingProfile(false);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine1.trim() || !addrCity.trim() || !addrPincode.trim()) return;
    addAddress({
      label: addrLabel || 'Home',
      recipient: addrRecipient.trim() || user?.name || 'Collector',
      phone: addrPhone.trim() || user?.phone || '',
      line1: addrLine1.trim(),
      city: addrCity.trim(),
      state: addrState.trim() || 'Delhi',
      pincode: addrPincode.trim(),
      isDefault: addresses.length === 0,
    });
    setAddrLine1('');
    setAddrCity('');
    setAddrState('');
    setAddrPincode('');
    setShowAddAddress(false);
  };

  const handleCopyTracking = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedTracking(code);
    setTimeout(() => setCopiedTracking((prev) => (prev === code ? null : prev)), 1500);
  };

  const initials = user
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'FK';

  return (
    <div className="min-h-screen bg-white text-[#051F20] flex flex-col">
      <Header />

      <main
        id="main-content"
        className="flex-1 w-full max-w-[1220px] mx-auto px-6 sm:px-10 pt-[96px] pb-24"
      >
        <div className="flex items-center justify-between gap-4 pb-5 mb-8 border-b border-[#DAF1DE]">
          <div className="flex items-center gap-2 text-xs text-[#235347]">
            <Link href="/" className="hover:text-[#051F20] transition">
              Home
            </Link>
            <span className="text-[#8EB69B]">/</span>
            <span className="text-[#051F20] font-semibold">My Profile</span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-xs font-semibold text-[#051F20] hover:bg-[#DAF1DE] transition"
          >
            <ArrowLeft size={14} />
            Back to Store
          </Link>
        </div>

        {!user ? (
          <div className="max-w-lg mx-auto my-12 p-10 rounded-3xl bg-[#F7FBF8] border border-[#8EB69B]/45 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center">
              <User size={26} />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-[#051F20]">Sign in to your account</h1>
              <p className="text-sm text-[#235347]">
                Access your orders, live 3D fabrication tracking, saved addresses, and wishlist.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openAuth('login')}
                className="px-6 py-3 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-sm font-semibold transition"
              >
                Login / Sign up
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Profile Hero Banner */}
            <div
              className="rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-6 shadow-md"
              style={{ background: 'linear-gradient(90deg, #235347 0%, #0b2b26 100%)' }}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#DAF1DE] text-[#051F20] font-bold flex items-center justify-center text-lg shadow-sm">
                  {initials}
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-2xl font-semibold text-white">{user.name}</h1>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold text-[#DAF1DE]">
                      <BadgeCheck size={12} />
                      Collector
                    </span>
                  </div>
                  <p className="text-xs text-[#DAF1DE]/85 mt-1">
                    {user.email} · {user.phone} · Member since {user.joinedAt}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={logoutUser}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white transition"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>

            {/* 2-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Sidebar */}
              <aside className="lg:col-span-3 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] p-3 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`shrink-0 w-auto lg:w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                        active
                          ? 'bg-[#163832] text-white shadow-sm'
                          : 'text-[#235347] hover:bg-[#DAF1DE]/65 hover:text-[#051F20]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {tab.icon}
                        <span>{tab.label}</span>
                      </span>
                      {typeof tab.count === 'number' && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] ${
                            active ? 'bg-white/20 text-white' : 'bg-[#DAF1DE] text-[#051F20]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </aside>

              {/* Main Content */}
              <div className="lg:col-span-9 space-y-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-2xl font-semibold text-[#051F20]">Account Overview</h2>
                      <button
                        type="button"
                        onClick={() => setEditingProfile((v) => !v)}
                        className="px-4 py-2 rounded-xl bg-[#DAF1DE] border border-[#8EB69B] text-xs font-semibold text-[#051F20]"
                      >
                        {editingProfile ? 'Cancel' : 'Edit Profile'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="text-left p-5 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] hover:border-[#163832] transition"
                      >
                        <div className="text-2xl font-semibold text-[#051F20]">{orders.length}</div>
                        <div className="text-xs text-[#235347] mt-0.5">Orders</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('wishlist')}
                        className="text-left p-5 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] hover:border-[#163832] transition"
                      >
                        <div className="text-2xl font-semibold text-[#051F20]">
                          {wishlist.length}
                        </div>
                        <div className="text-xs text-[#235347] mt-0.5">Wishlist</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('addresses')}
                        className="text-left p-5 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] hover:border-[#163832] transition"
                      >
                        <div className="text-2xl font-semibold text-[#051F20]">
                          {addresses.length}
                        </div>
                        <div className="text-xs text-[#235347] mt-0.5">Addresses</div>
                      </button>
                      <div className="p-5 rounded-2xl bg-[#051F20] text-white">
                        <div className="text-xl font-semibold tabular-nums">
                          {formatINR(totalSpent)}
                        </div>
                        <div className="text-xs text-[#DAF1DE]/80 mt-0.5">Total Spent</div>
                      </div>
                    </div>

                    {latestOrder && (
                      <div className="p-6 rounded-2xl bg-[#F7FBF8] border border-[#8EB69B]/45 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] uppercase tracking-widest text-[#235347] font-semibold">
                              Latest Order
                            </span>
                            <div className="flex items-center gap-2.5 mt-0.5">
                              <span className="font-mono text-sm font-bold text-[#051F20]">
                                {latestOrder.id}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#DAF1DE] text-[#163832] text-[10px] font-semibold">
                                {STAGE_BADGE[latestOrder.stage]}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('orders')}
                            className="text-xs font-semibold text-[#163832] hover:text-[#051F20] inline-flex items-center gap-1"
                          >
                            Track Details <ArrowUpRight size={13} />
                          </button>
                        </div>

                        <div className="grid grid-cols-5 gap-2">
                          {ORDER_STEPS.map((step, idx) => (
                            <div key={step} className="space-y-1">
                              <div
                                className={`h-2 rounded-full ${
                                  idx <= latestOrder.stage ? 'bg-[#163832]' : 'bg-[#DAF1DE]'
                                }`}
                              />
                              <div className="text-[10px] text-[#235347] truncate">{step}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {editingProfile ? (
                      <form
                        onSubmit={handleSaveProfile}
                        className="p-6 rounded-2xl bg-[#F7FBF8] border border-[#8EB69B]/50 space-y-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                              Full Name
                            </label>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#8EB69B]/60 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                              Phone
                            </label>
                            <input
                              type="tel"
                              value={editPhone}
                              onChange={(e) => setEditPhone(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#8EB69B]/60 text-sm"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-xl bg-[#163832] text-white text-xs font-semibold"
                        >
                          Save Changes
                        </button>
                      </form>
                    ) : (
                      <div className="rounded-2xl border border-[#DAF1DE] divide-y divide-[#DAF1DE] text-sm">
                        <div className="flex justify-between p-4">
                          <span className="text-[#235347]">Full Name</span>
                          <span className="font-semibold text-[#051F20]">{user.name}</span>
                        </div>
                        <div className="flex justify-between p-4">
                          <span className="text-[#235347]">Email</span>
                          <span className="font-semibold text-[#051F20]">{user.email}</span>
                        </div>
                        <div className="flex justify-between p-4">
                          <span className="text-[#235347]">Phone</span>
                          <span className="font-semibold text-[#051F20]">{user.phone}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div className="space-y-5">
                    <h2 className="text-2xl font-semibold text-[#051F20]">
                      Orders &amp; Live Tracking
                    </h2>

                    {orders.length === 0 ? (
                      <div className="p-10 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] text-center text-sm text-[#235347]">
                        No orders yet.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {orders.map((order) => {
                          const isExpanded = expandedOrderId === order.id;
                          return (
                            <div
                              key={order.id}
                              className="rounded-2xl border border-[#8EB69B]/45 bg-white overflow-hidden shadow-sm"
                            >
                              <div className="p-5 flex flex-wrap items-center justify-between gap-4 bg-[#F7FBF8] border-b border-[#DAF1DE]">
                                <div>
                                  <div className="flex items-center gap-2.5">
                                    <span className="text-sm font-bold font-mono text-[#051F20]">
                                      {order.id}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#DAF1DE] text-[#163832] text-[10px] font-semibold">
                                      {STAGE_BADGE[order.stage]}
                                    </span>
                                  </div>
                                  <div className="text-xs text-[#235347] mt-0.5">
                                    {order.createdAt} · {order.addressLabel}
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-[#051F20] mr-2 tabular-nums">
                                    {formatINR(order.total ?? order.subtotal)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => downloadUserReceipt(order)}
                                    className="px-3 py-2 rounded-xl bg-white border border-[#8EB69B]/60 text-xs font-semibold text-[#051F20] inline-flex items-center gap-1"
                                  >
                                    <Download size={13} /> Receipt
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                                    className="px-3.5 py-2 rounded-xl bg-[#163832] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                  >
                                    <Truck size={13} /> {isExpanded ? 'Hide' : 'Track'}
                                  </button>
                                </div>
                              </div>

                              <div className="p-5 space-y-3">
                                {order.items.map((item) => (
                                  <div key={item.key} className="flex items-center gap-3">
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="w-12 h-12 rounded-xl object-cover border border-[#DAF1DE]"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <div className="text-xs font-semibold text-[#051F20] truncate">
                                        {item.name}
                                      </div>
                                      <div className="text-[11px] text-[#235347]">
                                        {item.colorName} · {item.sizeName} · Qty {item.qty}
                                      </div>
                                    </div>
                                    <div className="text-xs font-semibold text-[#051F20] tabular-nums">
                                      {formatINR(item.unitPrice * item.qty)}
                                    </div>
                                  </div>
                                ))}

                                {isExpanded && (
                                  <div className="mt-4 pt-4 border-t border-[#DAF1DE] space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#235347]">
                                      <span className="inline-flex items-center gap-2">
                                        <span>
                                          {order.courier} ·{' '}
                                          <strong className="font-mono text-[#051F20]">
                                            {order.trackingCode}
                                          </strong>
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => handleCopyTracking(order.trackingCode)}
                                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#DAF1DE] text-[#051F20] text-[10px] font-semibold"
                                        >
                                          <Copy size={10} />{' '}
                                          {copiedTracking === order.trackingCode ? 'Copied' : 'Copy'}
                                        </button>
                                      </span>
                                      <span>
                                        Est. Delivery:{' '}
                                        <strong className="text-[#163832]">
                                          {order.estimatedDelivery}
                                        </strong>
                                      </span>
                                    </div>

                                    <div className="grid grid-cols-5 gap-2">
                                      {ORDER_STEPS.map((stepLabel, idx) => {
                                        const done = idx <= order.stage;
                                        return (
                                          <div key={stepLabel} className="space-y-1.5">
                                            <div
                                              className={`h-2 rounded-full ${
                                                done ? 'bg-[#163832]' : 'bg-[#DAF1DE]'
                                              }`}
                                            />
                                            <div className="flex items-center gap-1 text-[10px] font-medium text-[#051F20]">
                                              {done && (
                                                <Check
                                                  size={11}
                                                  className="text-[#163832] shrink-0"
                                                />
                                              )}
                                              <span
                                                className={
                                                  done ? 'font-semibold' : 'text-[#235347]/70'
                                                }
                                              >
                                                {stepLabel}
                                              </span>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'approvals' && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-2xl font-semibold text-[#051F20]">
                        Custom Design Approvals
                      </h2>
                      <p className="text-xs text-[#235347] mt-0.5">
                        Track your uploaded custom designs, review studio quotes, and place your order once approved.
                      </p>
                    </div>

                    {myRequests.length === 0 ? (
                      <div className="p-10 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] text-center space-y-2">
                        <div className="text-sm font-semibold text-[#051F20]">
                          No custom design requests yet
                        </div>
                        <p className="text-xs text-[#235347]">
                          Open any product that accepts custom designs to upload your artwork and instructions.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {myRequests.map((req) => (
                          <div
                            key={req.id}
                            className="p-5 rounded-2xl bg-white border border-[#8EB69B]/50 shadow-sm space-y-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="flex gap-4 min-w-0">
                                <img
                                  src={req.designImage || req.productImage}
                                  alt={req.designFileName}
                                  className="w-20 h-20 rounded-xl object-cover border border-[#DAF1DE] shrink-0"
                                />
                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-[#051F20]">
                                      {req.id}
                                    </span>
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                        req.status === 'quoted'
                                          ? 'bg-[#163832] text-white'
                                          : req.status === 'ordered'
                                          ? 'bg-[#DAF1DE] text-[#163832]'
                                          : req.status === 'rejected'
                                          ? 'bg-rose-50 text-rose-700'
                                          : 'bg-amber-50 text-amber-800'
                                      }`}
                                    >
                                      {req.status === 'pending'
                                        ? 'Pending Admin Review'
                                        : req.status === 'quoted'
                                        ? 'Quote Ready — Confirm'
                                        : req.status === 'ordered'
                                        ? 'Ordered'
                                        : 'Declined'}
                                    </span>
                                  </div>
                                  <div className="text-sm font-semibold text-[#051F20]">
                                    {req.productName}
                                  </div>
                                  <div className="text-xs text-[#235347]">
                                    Submitted {req.createdAt} · File: {req.designFileName}
                                  </div>
                                </div>
                              </div>

                              {req.status === 'quoted' && typeof req.quotedAmount === 'number' && (
                                <div className="text-right space-y-2 shrink-0">
                                  <div>
                                    <div className="text-[10px] uppercase tracking-wider text-[#235347] font-semibold">
                                      Approved Amount
                                    </div>
                                    <div className="text-2xl font-bold text-[#051F20] tabular-nums">
                                      {formatINR(req.quotedAmount)}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => openOrderModal(req)}
                                    className="px-5 py-2.5 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition shadow-sm"
                                  >
                                    Order Now →
                                  </button>
                                </div>
                              )}

                              {req.status === 'ordered' && req.orderId && (
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('orders')}
                                  className="px-4 py-2 rounded-xl bg-[#DAF1DE] text-[#051F20] text-xs font-semibold"
                                >
                                  View Order {req.orderId}
                                </button>
                              )}
                            </div>

                            <div className="p-3.5 rounded-xl bg-[#F7FBF8] border border-[#DAF1DE] text-xs text-[#235347]">
                              <strong className="text-[#051F20]">Your Instructions:</strong>{' '}
                              {req.instructions || '—'}
                            </div>

                            {req.adminNote && (
                              <div className="p-3.5 rounded-xl bg-[#DAF1DE]/45 border border-[#8EB69B]/50 text-xs text-[#051F20]">
                                <strong>Studio Note:</strong> {req.adminNote}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'wishlist' && (
                  <div className="space-y-5">
                    <h2 className="text-2xl font-semibold text-[#051F20]">Saved Wishlist</h2>
                    {wishlistedProducts.length === 0 ? (
                      <div className="p-10 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] text-center text-sm text-[#235347]">
                        Your wishlist is empty.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {wishlistedProducts.map((product) => (
                          <div
                            key={product.id}
                            className="flex gap-3.5 p-4 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE]"
                          >
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-20 h-20 rounded-xl object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-sm font-semibold text-[#051F20] truncate">
                                    {product.name}
                                  </div>
                                  <div className="text-xs text-[#235347] tabular-nums">
                                    {formatINR(product.basePrice)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => toggleWishlist(product.id, product.name)}
                                  className="text-[#235347] hover:text-rose-600"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                              <div className="flex items-center gap-2 mt-2">
                                <button
                                  type="button"
                                  onClick={() => openProduct(product.id)}
                                  className="px-3 py-1.5 rounded-xl bg-[#051F20] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                                >
                                  View <ArrowUpRight size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    addToCart({
                                      productId: product.id,
                                      name: product.name,
                                      code: product.code,
                                      image: product.image,
                                      colorName: product.colors[0]?.name || 'Standard',
                                      colorHex: product.colors[0]?.hex || '#163832',
                                      sizeName: product.sizes[0]?.name || 'Standard',
                                      sizeDimensions: product.sizes[0]?.dimensions || 'Standard',
                                      unitPrice:
                                        product.basePrice +
                                        (product.colors[0]?.priceDelta || 0) +
                                        (product.sizes[0]?.priceDelta || 0),
                                      qty: 1,
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-xl bg-[#DAF1DE] text-[#051F20] text-[11px] font-semibold inline-flex items-center gap-1"
                                >
                                  <ShoppingBag size={11} />+ Cart
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'addresses' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-2xl font-semibold text-[#051F20]">Saved Addresses</h2>
                      <button
                        type="button"
                        onClick={() => setShowAddAddress((v) => !v)}
                        className="px-4 py-2 rounded-xl bg-[#163832] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Plus size={14} /> Add Address
                      </button>
                    </div>

                    {showAddAddress && (
                      <form
                        onSubmit={handleSaveAddress}
                        className="p-5 rounded-2xl bg-[#F7FBF8] border border-[#8EB69B]/50 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            placeholder="Label"
                            value={addrLabel}
                            onChange={(e) => setAddrLabel(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Recipient Name"
                            value={addrRecipient}
                            onChange={(e) => setAddrRecipient(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                          />
                          <input
                            type="tel"
                            required
                            placeholder="Phone"
                            value={addrPhone}
                            onChange={(e) => setAddrPhone(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                          />
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="Street Address"
                          value={addrLine1}
                          onChange={(e) => setAddrLine1(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="City"
                            value={addrCity}
                            onChange={(e) => setAddrCity(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                          />
                          <input
                            type="text"
                            required
                            placeholder="State"
                            value={addrState}
                            onChange={(e) => setAddrState(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Pincode"
                            value={addrPincode}
                            onChange={(e) => setAddrPincode(e.target.value)}
                            className="px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="px-5 py-2 rounded-xl bg-[#051F20] text-white text-xs font-semibold"
                          >
                            Save Address
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowAddAddress(false)}
                            className="px-4 py-2 rounded-xl border border-[#8EB69B] text-xs font-semibold text-[#235347]"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`p-5 rounded-2xl border space-y-2 ${
                            addr.isDefault
                              ? 'bg-[#F7FBF8] border-[#163832]'
                              : 'bg-white border-[#DAF1DE]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#051F20]">
                              <MapPin size={13} className="text-[#163832]" />
                              {addr.label}
                            </span>
                            {addr.isDefault ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#163832] text-white text-[10px] font-semibold">
                                Default
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setDefaultAddress(addr.id)}
                                className="text-[11px] font-semibold text-[#163832] hover:underline"
                              >
                                Set Default
                              </button>
                            )}
                          </div>
                          <div className="text-xs font-semibold text-[#051F20]">
                            {addr.recipient}
                          </div>
                          <div className="text-xs text-[#235347] leading-relaxed">
                            {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-[#235347]">{addr.phone}</span>
                            {addresses.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeAddress(addr.id)}
                                className="text-xs text-rose-600 hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ORDER NOW ADDRESS MODAL FOR APPROVED CUSTOM DESIGN */}
      {orderingRequest && (
        <div
          className="fixed inset-0 z-[3200] bg-[#051F20]/60 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setOrderingRequest(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Enter Delivery Address"
        >
          <form
            onSubmit={handleConfirmCustomOrder}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#8EB69B]/60 shadow-2xl p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-[#051F20]">Confirm Custom Order</h3>
                <p className="text-xs text-[#235347] mt-0.5">
                  {orderingRequest.productName} ·{' '}
                  <strong className="text-[#051F20]">
                    {formatINR(orderingRequest.quotedAmount || 0)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOrderingRequest(null)}
                className="w-8 h-8 rounded-xl bg-[#F7FBF8] hover:bg-[#DAF1DE] flex items-center justify-center text-[#051F20]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#235347]">
                Select Delivery Address
              </div>
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                    selectedAddressId === addr.id
                      ? 'bg-[#F7FBF8] border-[#163832]'
                      : 'bg-white border-[#DAF1DE]'
                  }`}
                >
                  <input
                    type="radio"
                    name="customOrderAddress"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    className="mt-1 accent-[#163832]"
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[#051F20]">
                      {addr.label} · {addr.recipient}
                    </div>
                    <div className="text-[#235347]">
                      {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
                    </div>
                  </div>
                </label>
              ))}

              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                  selectedAddressId === 'new'
                    ? 'bg-[#F7FBF8] border-[#163832]'
                    : 'bg-white border-[#DAF1DE]'
                }`}
              >
                <input
                  type="radio"
                  name="customOrderAddress"
                  checked={selectedAddressId === 'new'}
                  onChange={() => setSelectedAddressId('new')}
                  className="accent-[#163832]"
                />
                <span className="text-xs font-semibold text-[#051F20]">Enter a New Address</span>
              </label>
            </div>

            {selectedAddressId === 'new' && (
              <div className="space-y-3 p-4 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Recipient Name"
                    value={newOrdRecipient}
                    onChange={(e) => setNewOrdRecipient(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={newOrdPhone}
                    onChange={(e) => setNewOrdPhone(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Street Address"
                  value={newOrdLine1}
                  onChange={(e) => setNewOrdLine1(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                />
                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={newOrdCity}
                    onChange={(e) => setNewOrdCity(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="State"
                    value={newOrdState}
                    onChange={(e) => setNewOrdState(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Pincode"
                    value={newOrdPincode}
                    onChange={(e) => setNewOrdPincode(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white border border-[#8EB69B]/50 text-xs"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={placingCustomOrder}
              className="w-full py-3 rounded-xl bg-[#163832] hover:bg-[#0B2B26] disabled:opacity-60 text-white text-sm font-semibold transition"
            >
              {placingCustomOrder
                ? 'Placing Order...'
                : `Confirm & Place Order · ${formatINR(orderingRequest.quotedAmount || 0)}`}
            </button>
          </form>
        </div>
      )}

      <Footer />
      <StoreDrawers />
      <AccountModals />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ProfileContent />
    </Suspense>
  );
}
