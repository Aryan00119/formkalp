'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  Package,
  ShoppingBag,
  Tag,
  Users,
  FileText,
  Download,
  Printer,
  Plus,
  Trash2,
  ArrowLeft,
  Search,
  Upload,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Menu,
  X,
  Eye,
  Pencil,
  FolderTree,
  Star,
  ExternalLink,
  Save,
  Sparkles,
} from 'lucide-react';
import { useStore, OrderRecord, OrderStage } from '@/context/StoreContext';
import { Product, ColorVariation, SizeVariation, CategoryItem } from '@/data/products';

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

const STAGE_LABELS: Record<OrderStage, string> = {
  0: 'Order Confirmed',
  1: '0.16mm 3D Printing',
  2: 'Studio Finishing',
  3: 'Dispatched',
  4: 'Delivered',
};

type AdminTab = 'dashboard' | 'analytics' | 'orders' | 'products' | 'categories' | 'custom-requests' | 'coupons' | 'users' | 'receipts';

function buildReceiptHtml(order: OrderRecord) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>FORMKALP Receipt — ${order.id}</title>
<style>
  body { font-family: Inter, Arial, sans-serif; color: #051F20; margin: 40px; line-height: 1.5; }
  .head { display: flex; justify-content: space-between; border-bottom: 2px solid #163832; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { font-size: 22px; font-weight: 700; letter-spacing: 0.12em; color: #163832; }
  .meta { font-size: 12px; color: #235347; text-align: right; }
  table { width: 100%; border-collapse: collapse; margin: 24px 0; }
  th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #DAF1DE; font-size: 13px; }
  th { background: #F7FBF8; color: #051F20; font-weight: 600; }
  .totals { max-width: 320px; margin-left: auto; font-size: 14px; }
  .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
  .totals .grand { font-size: 18px; font-weight: 700; border-top: 2px solid #163832; padding-top: 10px; margin-top: 6px; }
  .foot { margin-top: 40px; font-size: 11px; color: #235347; border-top: 1px solid #DAF1DE; padding-top: 12px; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <div class="brand">FORMKALP STUDIO</div>
      <div style="font-size:12px;color:#235347;">New Delhi, India · studio@formkalp.com</div>
    </div>
    <div class="meta">
      <div><strong>Receipt / Invoice:</strong> ${order.id}</div>
      <div><strong>Date:</strong> ${order.createdAt}</div>
      <div><strong>Tracking:</strong> ${order.trackingCode} (${order.courier})</div>
    </div>
  </div>
  <div style="font-size:13px;margin-bottom:16px;">
    <strong>Billed To:</strong> ${order.customerName} (${order.customerEmail})<br/>
    <strong>Delivery:</strong> ${order.addressLabel} · <strong>Status:</strong> ${STAGE_LABELS[order.stage]}
  </div>
  <table>
    <thead>
      <tr><th>Item</th><th>SKU</th><th>Variation</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr>
    </thead>
    <tbody>
      ${order.items
        .map(
          (it) => `<tr>
            <td>${it.name}</td><td>${it.code}</td><td>${it.colorName} · ${it.sizeName}</td>
            <td>${it.qty}</td><td>${formatINR(it.unitPrice)}</td><td>${formatINR(it.unitPrice * it.qty)}</td>
          </tr>`
        )
        .join('')}
    </tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>${formatINR(order.subtotal)}</span></div>
    ${order.discount > 0 ? `<div><span>Coupon (${order.couponCode || 'PROMO'})</span><span>-${formatINR(order.discount)}</span></div>` : ''}
    <div><span>Shipping</span><span>Complimentary</span></div>
    <div class="grand"><span>Total Paid</span><span>${formatINR(order.total ?? order.subtotal)}</span></div>
  </div>
  <div class="foot">Thank you for collecting with FORMKALP. Precision-crafted at 0.16mm layer resolution in New Delhi.</div>
</body>
</html>`;
}

function downloadOrderReceipt(order: OrderRecord) {
  const blob = new Blob([buildReceiptHtml(order)], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `FORMKALP-Receipt-${order.id}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function printOrderReceipt(order: OrderRecord) {
  const win = window.open('', '_blank', 'width=820,height=900');
  if (!win) return;
  win.document.write(buildReceiptHtml(order));
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 250);
}

function AdminDashboardContent() {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    customRequests,
    quoteCustomRequest,
    rejectCustomRequest,
    orders,
    updateOrderStage,
    coupons,
    createCoupon,
    toggleCouponActive,
    deleteCoupon,
    usersDirectory,
    addresses,
    toast,
    dismissToast,
  } = useStore();

  const searchParams = useSearchParams();
  const queryTab = searchParams?.get('tab') as AdminTab | null;

  const [activeTab, setActiveTab] = useState<AdminTab>(
    queryTab && ['dashboard', 'analytics', 'orders', 'products', 'categories', 'custom-requests', 'coupons', 'users', 'receipts'].includes(queryTab)
      ? queryTab
      : 'dashboard'
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});
  const [quoteNotes, setQuoteNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (
      queryTab &&
      ['dashboard', 'analytics', 'orders', 'products', 'categories', 'custom-requests', 'coupons', 'users', 'receipts'].includes(
        queryTab
      )
    ) {
      setActiveTab(queryTab);
    }
  }, [queryTab]);

  // Dashboard filters (matching reference)
  const [rangePreset, setRangePreset] = useState<'7d' | '30d' | '90d'>('30d');
  const [fromDate, setFromDate] = useState('2026-11-28');
  const [toDate, setToDate] = useState('2026-12-27');
  const [interval, setInterval] = useState<'daily' | 'weekly'>('daily');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Orders filter
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStageFilter, setOrderStageFilter] = useState<'all' | OrderStage>('all');

  // Add / Edit Product form (all 10 fields)
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pCode, setPCode] = useState('FK / NEW / 01');
  const [pSubtitle, setPSubtitle] = useState('');
  const [pCategory, setPCategory] = useState<string>('lamps');
  const [pPrice, setPPrice] = useState('2499');
  const [pRating, setPRating] = useState('4.9');
  const [pImage, setPImage] = useState('/images/project-living.jpg');
  const [pGallery, setPGallery] = useState<string[]>(['/images/project-living.jpg']);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pMaterial, setPMaterial] = useState('Bio-PLA & Anodized Aluminum');
  const [pSpecs, setPSpecs] = useState('Layer Resolution: 0.16mm\nLead Time: 3–5 Business Days');
  const [pHasColors, setPHasColors] = useState(true);
  const [pColors, setPColors] = useState<ColorVariation[]>([
    { name: 'Warm Alabaster', hex: '#EDE6D6', finish: 'Matte', priceDelta: 0 },
    { name: 'Obsidian Matte', hex: '#1A1C1E', finish: 'Carbon Matte', priceDelta: 200 },
  ]);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#235347');
  const [newColorPrice, setNewColorPrice] = useState('0');
  const [pHasSizes, setPHasSizes] = useState(true);
  const [pSizes, setPSizes] = useState<SizeVariation[]>([
    { name: 'Standard', dimensions: '18 × 18 × 24 cm', priceDelta: 0 },
    { name: 'Large', dimensions: '26 × 26 × 34 cm', priceDelta: 700 },
  ]);
  const [newSizeName, setNewSizeName] = useState('');
  const [newSizeDims, setNewSizeDims] = useState('');
  const [newSizePrice, setNewSizePrice] = useState('0');
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  // Live Product Preview Modal
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [previewImgIdx, setPreviewImgIdx] = useState(0);
  const [previewColorIdx, setPreviewColorIdx] = useState(0);
  const [previewSizeIdx, setPreviewSizeIdx] = useState(0);
  const [previewDetailTab, setPreviewDetailTab] = useState<'specs' | 'materials' | 'shipping'>('specs');

  // Categories CRUD state
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catTitle, setCatTitle] = useState('');
  const [catImage, setCatImage] = useState('/images/project-living.jpg');
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  // New Coupon form
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState<'percent' | 'flat'>('percent');
  const [cValue, setCValue] = useState('15');
  const [cMinOrder, setCMinOrder] = useState('1500');
  const [cIncludeProducts, setCIncludeProducts] = useState<string[]>([]);
  const [cExcludeProducts, setCExcludeProducts] = useState<string[]>([]);
  const [cIncludeProductInput, setCIncludeProductInput] = useState('');
  const [cExcludeProductInput, setCExcludeProductInput] = useState('');
  const [cIncludeCategories, setCIncludeCategories] = useState<string[]>([]);
  const [cExcludeCategories, setCExcludeCategories] = useState<string[]>([]);
  const [cStartFrom, setCStartFrom] = useState('');
  const [cValidTill, setCValidTill] = useState('');

  const addProductIdToList = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    rawValue: string,
    clearInput: () => void
  ) => {
    const id = rawValue.trim();
    if (!id) return;
    setter((prev) => (prev.includes(id) ? prev : [...prev, id]));
    clearInput();
  };

  const toggleIdInList = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string
  ) => {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  // Users search & expand
  const [userSearch, setUserSearch] = useState('');
  const [expandedUserEmail, setExpandedUserEmail] = useState<string | null>(null);

  // Metrics
  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.total ?? o.subtotal), 0),
    [orders]
  );
  const totalDiscounts = useMemo(
    () => orders.reduce((sum, o) => sum + (o.discount || 0), 0),
    [orders]
  );
  const totalUnitsSold = useMemo(
    () => orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.qty, 0), 0),
    [orders]
  );
  const avgOrderValue = orders.length ? Math.round(totalRevenue / orders.length) : 0;

  const stageCounts = useMemo(() => {
    const counts: Record<OrderStage, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    orders.forEach((o) => {
      counts[o.stage] = (counts[o.stage] || 0) + 1;
    });
    return counts;
  }, [orders]);

  const dailyBars = [
    { day: '12-14', orders: 6, rev: 11200 },
    { day: '12-15', orders: 9, rev: 16400 },
    { day: '12-16', orders: 5, rev: 9800 },
    { day: '12-17', orders: 12, rev: 22400 },
    { day: '12-18', orders: 7, rev: 13500 },
    { day: '12-19', orders: 4, rev: 8100 },
    { day: '12-20', orders: 8, rev: 15200 },
    { day: '12-21', orders: 11, rev: 21000 },
    { day: '12-22', orders: 6, rev: 12800 },
    { day: '12-23', orders: 10, rev: 19400 },
    { day: '12-24', orders: 8, rev: 14900 },
    { day: '12-25', orders: 5, rev: 9200 },
    { day: '12-26', orders: 7, rev: 14100 },
    { day: '12-27', orders: Math.max(2, orders.length), rev: Math.max(4000, totalRevenue) },
  ];
  const maxBar = Math.max(...dailyBars.map((b) => b.orders), 1);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStageFilter !== 'all' && o.stage !== orderStageFilter) return false;
      if (q) {
        const hay = `${o.id} ${o.customerName} ${o.customerEmail} ${o.trackingCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStageFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersDirectory.filter((u) => {
      if (!q) return true;
      return `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q);
    });
  }, [usersDirectory, userSearch]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const dataUrl = reader.result;
          setPGallery((prev) => {
            const next = [...prev, dataUrl];
            if (idx === 0 && !prev.length) setPImage(dataUrl);
            return next;
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPCode('FK / NEW / 01');
    setPSubtitle('');
    setPCategory(categories[0]?.id || 'lamps');
    setPPrice('2499');
    setPRating('4.9');
    setPImage('/images/project-living.jpg');
    setPGallery(['/images/project-living.jpg']);
    setNewImageUrl('');
    setPDesc('');
    setPMaterial('Bio-PLA & Anodized Aluminum');
    setPSpecs('Layer Resolution: 0.16mm\nLead Time: 3–5 Business Days');
    setPHasColors(true);
    setPColors([
      { name: 'Warm Alabaster', hex: '#EDE6D6', finish: 'Matte', priceDelta: 0 },
      { name: 'Obsidian Matte', hex: '#1A1C1E', finish: 'Carbon Matte', priceDelta: 200 },
    ]);
    setPHasSizes(true);
    setPSizes([
      { name: 'Standard', dimensions: '18 × 18 × 24 cm', priceDelta: 0 },
      { name: 'Large', dimensions: '26 × 26 × 34 cm', priceDelta: 700 },
    ]);
  };

  const startEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setPName(prod.name);
    setPCode(prod.code);
    setPSubtitle(prod.subtitle || '');
    setPCategory(prod.category);
    setPPrice(String(prod.basePrice));
    setPRating(String(prod.rating));
    const gallery = prod.gallery?.length ? prod.gallery : [prod.image];
    setPImage(prod.image || gallery[0]);
    setPGallery(gallery);
    setPDesc(prod.description || '');
    setPMaterial(prod.material || '');
    setPSpecs(prod.specifications || `Layer Resolution: ${prod.precision}\nLead Time: ${prod.leadTime}`);
    const hasColors = (prod.hasColorOptions ?? prod.colors.length > 0) && prod.colors.length > 0;
    const hasSizes = (prod.hasSizeOptions ?? prod.sizes.length > 0) && prod.sizes.length > 0;
    setPHasColors(hasColors);
    setPColors(prod.colors || []);
    setPHasSizes(hasSizes);
    setPSizes(prod.sizes || []);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPreviewModal = (prod: Product) => {
    setPreviewProduct(prod);
    setPreviewImgIdx(0);
    setPreviewColorIdx(0);
    setPreviewSizeIdx(0);
    setPreviewDetailTab('specs');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    setIsSavingProduct(true);
    const galleryList = pGallery.filter(Boolean);
    const primaryImage = pImage || galleryList[0] || '/images/project-living.jpg';
    const payload: Partial<Product> & { name: string } = {
      code: pCode.trim() || 'FK / STUDIO',
      name: pName.trim(),
      subtitle: pSubtitle.trim() || 'Precision 3D printed studio object',
      category: pCategory,
      basePrice: Math.max(0, Number(pPrice) || 0),
      rating: Math.min(5, Math.max(0, Number(pRating) || 5.0)),
      image: primaryImage,
      gallery: galleryList.length > 0 ? galleryList : [primaryImage],
      description:
        pDesc.trim() ||
        'Precision-crafted architectural object printed at 0.16mm layer resolution in New Delhi.',
      material: pMaterial.trim() || 'Bio-PLA Architectural Polymer',
      specifications: pSpecs.trim(),
      precision: '0.16mm Layer Resolution',
      leadTime: '3–5 Business Days',
      hasColorOptions: pHasColors,
      hasSizeOptions: pHasSizes,
      colors: pHasColors ? pColors : [],
      sizes: pHasSizes ? pSizes : [],
    };
    if (editingProductId) {
      await updateProduct(editingProductId, payload);
    } else {
      await addProduct(payload);
    }
    setIsSavingProduct(false);
    resetProductForm();
  };

  const handleCategoryImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCatImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const startEditCategory = (cat: CategoryItem) => {
    setEditingCategoryId(cat.id);
    setCatTitle(cat.title);
    setCatImage(cat.image);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catTitle.trim()) return;
    setIsSavingCategory(true);
    if (editingCategoryId) {
      await updateCategory(editingCategoryId, { title: catTitle.trim(), image: catImage.trim() });
    } else {
      await addCategory({ title: catTitle.trim(), image: catImage.trim() });
    }
    setEditingCategoryId(null);
    setCatTitle('');
    setCatImage('/images/project-living.jpg');
    setIsSavingCategory(false);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim()) return;
    createCoupon({
      code: cCode.trim().toUpperCase(),
      type: cType,
      value: Math.max(1, Number(cValue) || 10),
      minOrder: Math.max(0, Number(cMinOrder) || 0),
      active: true,
      includeProducts: cIncludeProducts,
      excludeProducts: cExcludeProducts,
      includeCategories: cIncludeCategories,
      excludeCategories: cExcludeCategories,
      startFrom: cStartFrom || undefined,
      validTill: cValidTill || undefined,
    });
    setCCode('');
    setCIncludeProducts([]);
    setCExcludeProducts([]);
    setCIncludeProductInput('');
    setCExcludeProductInput('');
    setCIncludeCategories([]);
    setCExcludeCategories([]);
    setCStartFrom('');
    setCValidTill('');
  };

  const sidebarItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={17} /> },
    { id: 'orders', label: 'Orders & Track', icon: <Package size={17} />, badge: orders.length },
    { id: 'products', label: 'Products', icon: <ShoppingBag size={17} />, badge: products.length },
    { id: 'categories', label: 'Categories', icon: <FolderTree size={17} />, badge: categories.length },
    {
      id: 'custom-requests',
      label: 'Custom Design Requests',
      icon: <Sparkles size={17} />,
      badge: customRequests.filter((r) => r.status === 'pending').length || undefined,
    },
    { id: 'coupons', label: 'Coupons', icon: <Tag size={17} />, badge: coupons.length },
    { id: 'users', label: 'Users', icon: <Users size={17} />, badge: usersDirectory.length },
    { id: 'receipts', label: 'Receipts', icon: <FileText size={17} /> },
  ];

  return (
    <div className="min-h-screen bg-[#F7FBF8] flex flex-col lg:flex-row text-[#051F20]">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-neutral-200 sticky top-0 z-40">
        <div>
          <div className="font-bold text-sm tracking-wide text-[#051F20]">FORMKALP</div>
          <div className="text-[10px] uppercase tracking-widest text-[#235347]">Admin Panel</div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          className="p-2 rounded-lg bg-[#F7FBF8] border border-[#8EB69B]/40 text-[#051F20]"
        >
          {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* LEFT SIDEBAR */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden lg:flex'
        } w-64 shrink-0 bg-white border-r border-neutral-200 flex-col justify-between lg:sticky lg:top-0 lg:h-screen`}
      >
        <div className="p-5 space-y-6">
          <div>
            <div className="text-lg font-bold tracking-tight" style={{ color: '#051F20' }}>
              FORMKALP
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#235347] mt-0.5">
              ADMIN PANEL
            </div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-[#DAF1DE] text-[#051F20] border border-[#8EB69B]/60'
                      : 'text-[#235347] hover:bg-[#F7FBF8] hover:text-[#051F20]'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] ${
                        active ? 'bg-[#163832] text-white' : 'bg-neutral-100 text-[#235347]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-neutral-200 space-y-3">
          <div>
            <div className="text-xs font-bold text-[#051F20]">Super Admin</div>
            <div className="text-[11px] text-[#235347]">studio@formkalp.com</div>
            <div className="text-[10px] font-semibold text-[#163832] mt-0.5">New Delhi Studio</div>
          </div>
          <Link
            href="/"
            className="w-full py-2.5 px-3 rounded-xl border border-neutral-200 hover:bg-[#F7FBF8] text-xs font-semibold text-[#051F20] flex items-center justify-center gap-2 transition"
          >
            <ArrowLeft size={14} />
            Back to Storefront
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main id="main-content" className="flex-1 p-5 sm:p-8 lg:p-10 space-y-6 overflow-x-hidden" style={{ color: '#051F20' }}>
        {/* DASHBOARD & ANALYTICS */}
        {(activeTab === 'dashboard' || activeTab === 'analytics') && (
          <div className="space-y-6">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-bold tracking-tight"
                style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
              >
                {activeTab === 'dashboard' ? 'Platform overview' : 'Detailed Analytics'}
              </h1>
              <p
                className="text-xs sm:text-sm mt-1"
                style={{ color: '#235347', WebkitTextFillColor: '#235347' }}
              >
                Live snapshot of orders, revenue, products, coupons, and customer activity · All
                categories.
              </p>
            </div>

            {/* Sub-tabs */}
            <div className="inline-flex rounded-xl bg-white border border-neutral-200 p-1 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'dashboard'
                    ? 'bg-[#DAF1DE] text-[#051F20]'
                    : 'text-[#235347] hover:text-[#051F20]'
                }`}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'analytics'
                    ? 'bg-[#DAF1DE] text-[#051F20]'
                    : 'text-[#235347] hover:text-[#051F20]'
                }`}
              >
                Sales &amp; Pipeline
              </button>
            </div>

            {/* Filter Bar */}
            <div className="rounded-2xl bg-white border border-neutral-200 p-4 flex flex-wrap items-end gap-4 shadow-sm">
              <div>
                <div className="text-[11px] font-semibold text-[#235347] mb-1.5">Range</div>
                <div className="inline-flex rounded-xl border border-neutral-200 p-0.5 bg-[#F8FAFC]">
                  {(['7d', '30d', '90d'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRangePreset(r)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        rangePreset === r ? 'bg-[#163832] text-white' : 'text-[#235347]'
                      }`}
                    >
                      {r === '7d' ? '7 days' : r === '30d' ? '30 days' : '90 days'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#235347] mb-1.5">
                  From
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs text-[#051F20] bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#235347] mb-1.5">To</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs text-[#051F20] bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#235347] mb-1.5">
                  Interval
                </label>
                <select
                  value={interval}
                  onChange={(e) => setInterval(e.target.value as 'daily' | 'weekly')}
                  className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs text-[#051F20] bg-white font-medium"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>

              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] font-semibold text-[#235347] mb-1.5">
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 text-xs text-[#051F20] bg-white font-medium"
                >
                  <option value="all">All categories (combined)</option>
                  <option value="lamps">Architectural Lamps</option>
                  <option value="homedecor">Home Decor</option>
                  <option value="office">Workspace &amp; Desk</option>
                  <option value="trophies">Trophies</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {}}
                className="px-5 py-2 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition"
              >
                Apply
              </button>
            </div>

            {/* KPI Cards Grid (matching screenshot 2) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#235347]">
                  USERS
                </div>
                <div className="text-3xl font-bold text-[#051F20] mt-2">
                  {usersDirectory.length}
                </div>
                <div className="text-xs text-[#235347] mt-1">Registered collectors</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#235347]">
                  PRODUCTS LISTED
                </div>
                <div className="text-3xl font-bold text-[#051F20] mt-2">{products.length}</div>
                <div className="text-xs text-[#235347] mt-1">Active in storefront</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#235347]">
                  SHOP ORDERS
                </div>
                <div className="text-3xl font-bold text-[#051F20] mt-2">{orders.length}</div>
                <div className="text-xs text-[#235347] mt-1">
                  {stageCounts[4]} delivered · {orders.length - stageCounts[4]} in progress
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#235347]">
                  UNITS SOLD
                </div>
                <div className="text-3xl font-bold text-[#051F20] mt-2">{totalUnitsSold}</div>
                <div className="text-xs text-[#235347] mt-1">Paid &amp; queued for print</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#235347]">
                  REVENUE
                </div>
                <div className="text-3xl font-bold text-[#051F20] mt-2 tabular-nums">
                  {formatINR(totalRevenue)}
                </div>
                <div className="text-xs text-[#235347] mt-1">Collected, less discounts</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#235347]">
                  AVG ORDER VALUE
                </div>
                <div className="text-3xl font-bold text-[#051F20] mt-2 tabular-nums">
                  {formatINR(avgOrderValue)}
                </div>
                <div className="text-xs text-[#235347] mt-1">Per studio order</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#235347]">
                  ACTIVE COUPONS
                </div>
                <div className="text-3xl font-bold text-[#051F20] mt-2">
                  {coupons.filter((c) => c.active).length}
                </div>
                <div className="text-xs text-[#235347] mt-1">
                  {formatINR(totalDiscounts)} total discounts
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#235347]">
                  FULFILLMENT RATE
                </div>
                <div className="text-3xl font-bold text-[#051F20] mt-2">98.5%</div>
                <div className="text-xs text-[#235347] mt-1">On-time 0.16mm dispatch</div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Bar Chart */}
              <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-sm space-y-4">
                <div className="text-sm font-bold text-[#051F20]">New orders (daily)</div>
                <div className="h-44 flex items-end gap-2 pt-4">
                  {dailyBars.map((b) => {
                    const h = Math.max(12, Math.round((b.orders / maxBar) * 100));
                    return (
                      <div
                        key={b.day}
                        className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full"
                      >
                        <span className="text-[10px] font-semibold text-[#235347]">{b.orders}</span>
                        <div className="w-full flex items-end h-full">
                          <div
                            className="w-full bg-[#163832] hover:bg-[#235347] rounded-t-md transition-all"
                            style={{ height: `${h}%` }}
                          />
                        </div>
                        <span className="text-[9px] text-[#235347] -rotate-45 origin-top-left mt-1">
                          {b.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Revenue Area Chart */}
              <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-[#051F20]">
                    Revenue <span className="text-xs font-normal text-[#235347]">(INR)</span>
                  </div>
                  <span className="text-xs font-semibold text-[#163832]">
                    {formatINR(totalRevenue)}
                  </span>
                </div>
                <div className="h-44 w-full flex items-end">
                  <svg viewBox="0 0 400 140" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="fkRevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8EB69B" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#DAF1DE" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,110 L35,95 L70,105 L105,60 L140,80 L175,45 L210,75 L245,30 L280,55 L315,25 L350,65 L400,20 L400,140 L0,140 Z"
                      fill="url(#fkRevGrad)"
                    />
                    <path
                      d="M0,110 L35,95 L70,105 L105,60 L140,80 L175,45 L210,75 L245,30 L280,55 L315,25 L350,65 L400,20"
                      fill="none"
                      stroke="#163832"
                      strokeWidth="2.5"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS & RECEIPTS */}
        {(activeTab === 'orders' || activeTab === 'receipts') && (
          <div className="space-y-6">
            <div>
              <h1
                className="text-2xl font-bold text-[#051F20]"
                style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
              >
                {activeTab === 'receipts'
                  ? 'Order Receipts & Invoices'
                  : 'Track All Orders & Receipts'}
              </h1>
              <p className="text-xs sm:text-sm text-[#235347] mt-1">
                Update fabrication/shipping stages live, print PDF invoices, or download receipts.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-3.5 rounded-2xl border border-neutral-200">
              <div className="relative flex-1">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#235347]"
                />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by Order ID, Customer, Email, or Tracking Code..."
                  className="w-full pl-9 pr-4 py-2 text-sm bg-transparent focus:outline-none"
                />
              </div>
              <select
                value={orderStageFilter}
                onChange={(e) =>
                  setOrderStageFilter(
                    e.target.value === 'all' ? 'all' : (Number(e.target.value) as OrderStage)
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs font-semibold text-[#051F20]"
              >
                <option value="all">All Stages</option>
                {([0, 1, 2, 3, 4] as OrderStage[]).map((s) => (
                  <option key={s} value={s}>
                    {STAGE_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-white border border-neutral-200 p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-base text-[#051F20]">
                          {order.id}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#DAF1DE] text-[#163832] text-[11px] font-semibold">
                          {STAGE_LABELS[order.stage]}
                        </span>
                      </div>
                      <div className="text-xs text-[#235347] mt-1">
                        <strong>{order.customerName}</strong> ({order.customerEmail}) ·{' '}
                        {order.addressLabel} · Tracking:{' '}
                        <span className="font-mono">{order.trackingCode}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.stage}
                        onChange={(e) =>
                          updateOrderStage(order.id, Number(e.target.value) as OrderStage)
                        }
                        aria-label={`Update status for ${order.id}`}
                        className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs font-semibold text-[#051F20]"
                      >
                        {([0, 1, 2, 3, 4] as OrderStage[]).map((s) => (
                          <option key={s} value={s}>
                            Stage: {STAGE_LABELS[s]}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => printOrderReceipt(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DAF1DE] hover:bg-[#8EB69B]/40 text-[#051F20] text-xs font-semibold transition"
                      >
                        <Printer size={14} />
                        Print / PDF
                      </button>

                      <button
                        type="button"
                        onClick={() => downloadOrderReceipt(order)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition"
                      >
                        <Download size={14} />
                        Download Receipt
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {([0, 1, 2, 3, 4] as OrderStage[]).map((s) => (
                      <div key={s} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            s <= order.stage ? 'bg-[#163832]' : 'bg-[#DAF1DE]'
                          }`}
                        />
                        <div className="text-[10px] text-[#235347] truncate">{STAGE_LABELS[s]}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 text-xs pt-2 border-t border-neutral-100">
                    <div className="space-y-1">
                      {order.items.map((it) => (
                        <div key={it.key} className="text-[#051F20]">
                          <strong>{it.qty}×</strong> {it.name} ({it.colorName} · {it.sizeName}) —{' '}
                          {formatINR(it.unitPrice * it.qty)}
                        </div>
                      ))}
                    </div>
                    <div className="text-right">
                      {order.discount > 0 && (
                        <div className="text-[#163832] font-medium">
                          Coupon {order.couponCode}: −{formatINR(order.discount)}
                        </div>
                      )}
                      <div className="text-base font-bold text-[#051F20]">
                        Total: {formatINR(order.total ?? order.subtotal)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PRODUCTS — Tabular View + Top-Right Add New Product Button */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2
                  className="text-xl font-bold text-[#051F20]"
                  style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
                >
                  All Listed Products ({products.length})
                </h2>
                <p className="text-xs text-[#235347] mt-0.5">
                  Manage catalog items, preview live product pages, or edit pricing &amp; variations.
                </p>
              </div>
              <Link
                href="/admin/products/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold shadow-sm transition shrink-0"
              >
                <Plus size={15} />
                Add New Product
              </Link>
            </div>

            <div className="rounded-2xl bg-white border border-neutral-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="bg-[#F7FBF8] border-b border-[#DAF1DE] text-[11px] font-semibold uppercase tracking-wider text-[#235347]">
                      <th className="py-3.5 px-5">Product</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Rating</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Variations</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 text-sm">
                    {products.map((prod) => {
                      const catObj = categories.find((c) => c.id === prod.category);
                      return (
                        <tr
                          key={prod.id}
                          className="hover:bg-[#F7FBF8]/70 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3.5">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-12 h-12 rounded-xl object-cover border border-[#DAF1DE] shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-semibold text-[#051F20] truncate max-w-[240px] flex items-center gap-2">
                                  <span className="truncate">{prod.name}</span>
                                  {prod.acceptCustomDesign && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#163832] text-white text-[9px] font-semibold shrink-0">
                                      Custom
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-mono text-[#235347]">
                                  ID: {prod.id} · {prod.code}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex px-2.5 py-1 rounded-full bg-[#DAF1DE] text-[#163832] text-[11px] font-semibold">
                              {catObj?.title || prod.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#051F20] tabular-nums">
                              <Star size={12} className="fill-[#163832] text-[#163832]" />
                              {Number(prod.rating || 5).toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-[#051F20] tabular-nums">
                            {formatINR(prod.basePrice)}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#235347]">
                            {prod.colors?.length || 0} colors · {prod.sizes?.length || 0} sizes
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openPreviewModal(prod)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F7FBF8] hover:bg-[#DAF1DE] border border-[#8EB69B]/50 text-[#051F20] text-xs font-semibold transition"
                              >
                                <Eye size={13} />
                                View
                              </button>
                              <Link
                                href={`/admin/products/new?edit=${encodeURIComponent(prod.id)}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition"
                              >
                                <Pencil size={13} />
                                Edit
                              </Link>
                              <button
                                type="button"
                                onClick={() => deleteProduct(prod.id)}
                                className="w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition"
                                title="Delete product"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <form
              onSubmit={handleSaveCategory}
              className="lg:col-span-5 rounded-2xl bg-white border border-neutral-200 p-6 shadow-sm space-y-4 h-fit"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  className="text-xl font-bold text-[#051F20]"
                  style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
                >
                  {editingCategoryId ? 'Edit Category' : 'Add New Category'}
                </h2>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(null);
                      setCatTitle('');
                      setCatImage('/images/project-living.jpg');
                    }}
                    className="px-3 py-1 rounded-lg bg-[#F7FBF8] border border-neutral-200 text-xs font-semibold text-[#235347]"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                  1. Title of Category *
                </label>
                <input
                  type="text"
                  required
                  value={catTitle}
                  onChange={(e) => setCatTitle(e.target.value)}
                  placeholder="e.g. Sculptural Lamps"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-[11px] font-semibold uppercase text-[#235347]">
                  2. Image of Category
                </label>
                <div className="flex items-center gap-2.5">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DAF1DE] border border-[#8EB69B] text-xs font-semibold text-[#051F20] shrink-0">
                    <Upload size={14} />
                    Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCategoryImageUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={catImage}
                    onChange={(e) => setCatImage(e.target.value)}
                    placeholder="or paste image URL"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                  />
                </div>
                {catImage && (
                  <img
                    src={catImage}
                    alt="Category preview"
                    className="w-full h-44 object-cover rounded-xl border border-[#DAF1DE]"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={isSavingCategory}
                className="w-full py-3 rounded-xl bg-[#163832] hover:bg-[#0B2B26] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                {editingCategoryId ? <Save size={16} /> : <Plus size={16} />}
                {isSavingCategory
                  ? 'Saving...'
                  : editingCategoryId
                  ? 'Save Category'
                  : 'Create Category'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              <h2
                className="text-xl font-bold text-[#051F20]"
                style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
              >
                Listed Categories ({categories.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => {
                  const prodCount = products.filter((p) => p.category === cat.id).length;
                  return (
                    <div
                      key={cat.id}
                      className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm"
                    >
                      <img
                        src={cat.image}
                        alt={cat.title}
                        className="w-20 h-20 rounded-xl object-cover border border-[#DAF1DE] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-[#051F20] truncate">
                          {cat.title}
                        </div>
                        <div className="text-xs text-[#235347] mt-0.5">
                          {prodCount} {prodCount === 1 ? 'product' : 'products'}
                        </div>
                        <div className="flex items-center gap-2 mt-2.5">
                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            className="px-3 py-1.5 rounded-lg bg-[#163832] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <Pencil size={11} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCategory(cat.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-rose-100"
                          >
                            <Trash2 size={11} /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* CUSTOM DESIGN REQUESTS */}
        {activeTab === 'custom-requests' && (
          <div className="space-y-5">
            <div>
              <h2
                className="text-xl font-bold text-[#051F20]"
                style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
              >
                Custom Design Requests ({customRequests.length})
              </h2>
              <p className="text-xs text-[#235347] mt-0.5">
                Review uploaded designs from buyers, inspect special instructions, and send your quoted amount for confirmation.
              </p>
            </div>

            {customRequests.length === 0 ? (
              <div className="p-12 rounded-2xl bg-white border border-neutral-200 text-center space-y-2">
                <Sparkles size={26} className="mx-auto text-[#8EB69B]" />
                <div className="text-sm font-semibold text-[#051F20]">
                  No custom design requests yet
                </div>
                <p className="text-xs text-[#235347]">
                  Enable &ldquo;Accept custom Design&rdquo; on any product to let buyers upload their designs.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {customRequests.map((req) => {
                  const amountVal =
                    quoteAmounts[req.id] !== undefined
                      ? quoteAmounts[req.id]
                      : req.quotedAmount
                      ? String(req.quotedAmount)
                      : '';
                  const noteVal =
                    quoteNotes[req.id] !== undefined ? quoteNotes[req.id] : req.adminNote || '';
                  return (
                    <div
                      key={req.id}
                      className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex gap-4 min-w-0">
                          <img
                            src={req.designImage || req.productImage}
                            alt={req.designFileName}
                            className="w-24 h-24 rounded-xl object-cover border border-[#DAF1DE] shrink-0 bg-[#F7FBF8]"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#051F20]">
                                {req.id}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                                  req.status === 'pending'
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                    : req.status === 'quoted'
                                    ? 'bg-[#163832] text-white'
                                    : req.status === 'ordered'
                                    ? 'bg-[#DAF1DE] text-[#163832]'
                                    : 'bg-rose-50 text-rose-700'
                                }`}
                              >
                                {req.status}
                              </span>
                            </div>
                            <div className="text-sm font-semibold text-[#051F20]">
                              {req.productName}
                            </div>
                            <div className="text-xs text-[#235347]">
                              <strong>{req.customerName}</strong> · {req.customerEmail}
                              {req.customerPhone ? ` · ${req.customerPhone}` : ''}
                            </div>
                            <div className="text-[11px] text-[#235347]/80">
                              Submitted {req.createdAt} · File: {req.designFileName}
                            </div>
                          </div>
                        </div>

                        {req.status === 'ordered' && req.orderId && (
                          <div className="text-right">
                            <div className="text-xs font-semibold text-[#163832]">
                              Ordered · {req.orderId}
                            </div>
                            <div className="text-lg font-bold text-[#051F20] tabular-nums">
                              {formatINR(req.quotedAmount || 0)}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#F7FBF8] border border-[#DAF1DE] text-xs text-[#235347]">
                        <strong className="text-[#051F20]">Special Instructions:</strong>{' '}
                        {req.instructions || 'No instructions provided.'}
                      </div>

                      {req.status !== 'ordered' && (
                        <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-neutral-100">
                          <div className="w-40">
                            <label className="block text-[10px] font-semibold uppercase text-[#235347] mb-1">
                              Confirm Amount (₹)
                            </label>
                            <input
                              type="number"
                              min="0"
                              placeholder="e.g. 3499"
                              value={amountVal}
                              onChange={(e) =>
                                setQuoteAmounts((prev) => ({ ...prev, [req.id]: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm font-semibold"
                            />
                          </div>
                          <div className="flex-1 min-w-[200px]">
                            <label className="block text-[10px] font-semibold uppercase text-[#235347] mb-1">
                              Note to Customer (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Ready in 5 days with matte brass base"
                              value={noteVal}
                              onChange={(e) =>
                                setQuoteNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const num = Number(amountVal);
                              if (!num || num <= 0) return;
                              quoteCustomRequest(req.id, num, noteVal);
                            }}
                            className="px-4 py-2.5 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition"
                          >
                            Send Amount for Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectCustomRequest(req.id, noteVal)}
                            className="px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* COUPONS */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleCreateCoupon}
              className="lg:col-span-5 rounded-2xl bg-white border border-neutral-200 p-6 shadow-sm space-y-4 h-fit"
            >
              <h2
                className="text-xl font-bold text-[#051F20]"
                style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
              >
                Create Order Coupon
              </h2>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value)}
                  placeholder="e.g. FORM20"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm uppercase font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                    Discount Type
                  </label>
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value as 'percent' | 'flat')}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs font-semibold"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                    Value ({cType === 'percent' ? '%' : '₹'})
                  </label>
                  <input
                    type="number"
                    required
                    value={cValue}
                    onChange={(e) => setCValue(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                  Minimum Order Value (₹)
                </label>
                <input
                  type="number"
                  value={cMinOrder}
                  onChange={(e) => setCMinOrder(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                />
              </div>

              {/* Start From & Valid Till Date/Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                    Start From (Date &amp; Time)
                  </label>
                  <input
                    type="datetime-local"
                    value={cStartFrom}
                    onChange={(e) => setCStartFrom(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                    Valid Till (Date &amp; Time)
                  </label>
                  <input
                    type="datetime-local"
                    value={cValidTill}
                    onChange={(e) => setCValidTill(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                  />
                </div>
              </div>

              {/* Include / Exclude Categories */}
              <div className="space-y-2 p-3.5 rounded-xl bg-[#F8FAFC] border border-neutral-200">
                <div className="text-[11px] font-semibold uppercase text-[#235347]">
                  Include Category ({cIncludeCategories.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => {
                    const selected = cIncludeCategories.includes(cat.id);
                    return (
                      <button
                        key={`inc-cat-${cat.id}`}
                        type="button"
                        onClick={() => toggleIdInList(setCIncludeCategories, cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                          selected
                            ? 'bg-[#163832] text-white border-[#163832]'
                            : 'bg-white text-[#235347] border-neutral-200 hover:border-[#163832]'
                        }`}
                      >
                        {cat.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 p-3.5 rounded-xl bg-[#F8FAFC] border border-neutral-200">
                <div className="text-[11px] font-semibold uppercase text-[#235347]">
                  Exclude Category ({cExcludeCategories.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => {
                    const selected = cExcludeCategories.includes(cat.id);
                    return (
                      <button
                        key={`exc-cat-${cat.id}`}
                        type="button"
                        onClick={() => toggleIdInList(setCExcludeCategories, cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                          selected
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-[#235347] border-neutral-200 hover:border-rose-400'
                        }`}
                      >
                        {cat.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Include / Exclude Products by Product ID */}
              <div className="space-y-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-neutral-200">
                <div className="text-[11px] font-semibold uppercase text-[#235347]">
                  Include Products ({cIncludeProducts.length})
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cIncludeProductInput}
                    onChange={(e) => setCIncludeProductInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addProductIdToList(setCIncludeProducts, cIncludeProductInput, () =>
                          setCIncludeProductInput('')
                        );
                      }
                    }}
                    placeholder="Enter product ID (e.g. origami-lamp)"
                    className="flex-1 px-3 py-2 rounded-lg bg-white border border-neutral-200 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addProductIdToList(setCIncludeProducts, cIncludeProductInput, () =>
                        setCIncludeProductInput('')
                      )
                    }
                    className="px-3.5 py-2 bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold shrink-0"
                  >
                    Add
                  </button>
                </div>
                {cIncludeProducts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cIncludeProducts.map((id) => {
                      const matched = products.find((p) => p.id === id);
                      return (
                        <span
                          key={`inc-chip-${id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#DAF1DE] text-[#051F20] text-[11px] font-mono"
                        >
                          <span>{matched ? `${id} (${matched.name})` : id}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCIncludeProducts((prev) => prev.filter((item) => item !== id))
                            }
                            className="font-bold text-[#163832] hover:text-rose-700"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-neutral-200">
                <div className="text-[11px] font-semibold uppercase text-[#235347]">
                  Exclude Products ({cExcludeProducts.length})
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cExcludeProductInput}
                    onChange={(e) => setCExcludeProductInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addProductIdToList(setCExcludeProducts, cExcludeProductInput, () =>
                          setCExcludeProductInput('')
                        );
                      }
                    }}
                    placeholder="Enter product ID (e.g. origami-lamp)"
                    className="flex-1 px-3 py-2 rounded-lg bg-white border border-neutral-200 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addProductIdToList(setCExcludeProducts, cExcludeProductInput, () =>
                        setCExcludeProductInput('')
                      )
                    }
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0"
                  >
                    Add
                  </button>
                </div>
                {cExcludeProducts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cExcludeProducts.map((id) => {
                      const matched = products.find((p) => p.id === id);
                      return (
                        <span
                          key={`exc-chip-${id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-mono"
                        >
                          <span>{matched ? `${id} (${matched.name})` : id}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCExcludeProducts((prev) => prev.filter((item) => item !== id))
                            }
                            className="font-bold text-rose-600 hover:text-rose-800"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                <Plus size={16} />
                Create Coupon
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              <h2
                className="text-xl font-bold text-[#051F20]"
                style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
              >
                Active &amp; Past Coupons
              </h2>
              <div className="space-y-3">
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-base text-[#051F20]">
                          {c.code}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            c.active
                              ? 'bg-[#DAF1DE] text-[#163832]'
                              : 'bg-neutral-100 text-neutral-500'
                          }`}
                        >
                          {c.active ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <div className="text-xs text-[#235347] mt-1">
                        {c.type === 'percent' ? `${c.value}% off` : `${formatINR(c.value)} off`} ·
                        Min order {formatINR(c.minOrder)} · Used {c.usedCount} times
                      </div>
                      {(c.startFrom || c.validTill) && (
                        <div className="text-[11px] text-[#235347]/85 mt-1">
                          {c.startFrom && (
                            <span>Start: {new Date(c.startFrom).toLocaleString('en-IN')}</span>
                          )}
                          {c.startFrom && c.validTill && <span> · </span>}
                          {c.validTill && (
                            <span>Valid till: {new Date(c.validTill).toLocaleString('en-IN')}</span>
                          )}
                        </div>
                      )}
                      {((c.includeProducts?.length || 0) > 0 ||
                        (c.excludeProducts?.length || 0) > 0 ||
                        (c.includeCategories?.length || 0) > 0 ||
                        (c.excludeCategories?.length || 0) > 0) && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {(c.includeCategories?.length || 0) > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[#DAF1DE] text-[#163832] text-[10px] font-semibold">
                              +{c.includeCategories!.length} cat
                            </span>
                          )}
                          {(c.excludeCategories?.length || 0) > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-semibold">
                              −{c.excludeCategories!.length} cat
                            </span>
                          )}
                          {(c.includeProducts?.length || 0) > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[#DAF1DE] text-[#163832] text-[10px] font-semibold">
                              +{c.includeProducts!.length} prod
                            </span>
                          )}
                          {(c.excludeProducts?.length || 0) > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-semibold">
                              −{c.excludeProducts!.length} prod
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCouponActive(c.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs font-semibold text-[#051F20]"
                      >
                        {c.active ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCoupon(c.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-full"
                        aria-label={`Delete ${c.code}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1
                  className="text-2xl font-bold text-[#051F20]"
                  style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
                >
                  Customer Directory ({usersDirectory.length})
                </h1>
                <p className="text-xs sm:text-sm text-[#235347] mt-1">
                  Inspect registered users, contact details, order history, and saved addresses.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#235347]"
                />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-neutral-200 text-xs"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredUsers.map((u) => {
                const userOrders = orders.filter(
                  (o) => o.customerEmail.toLowerCase() === u.email.toLowerCase()
                );
                const spent = userOrders.reduce((s, o) => s + (o.total ?? o.subtotal), 0);
                const isExpanded = expandedUserEmail === u.email;

                return (
                  <div
                    key={u.email}
                    className="rounded-2xl bg-white border border-neutral-200 overflow-hidden shadow-sm"
                  >
                    <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-bold text-[#051F20]">{u.name}</div>
                        <div className="text-xs text-[#235347]">
                          {u.email} · {u.phone} · Joined {u.joinedAt}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-xs text-[#235347]">{userOrders.length} orders</div>
                          <div className="text-sm font-bold text-[#163832] tabular-nums">
                            {formatINR(spent)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExpandedUserEmail(isExpanded ? null : u.email)}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs font-semibold text-[#051F20]"
                        >
                          {isExpanded ? 'Hide Details' : 'View Data'}
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-4 sm:p-5 bg-[#F8FAFC] border-t border-neutral-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <div className="font-semibold uppercase text-[#235347]">
                            Order History ({userOrders.length})
                          </div>
                          {userOrders.length === 0 ? (
                            <div className="text-[#235347]">No orders placed yet.</div>
                          ) : (
                            userOrders.map((o) => (
                              <div
                                key={o.id}
                                className="p-3 rounded-xl bg-white border border-neutral-200 flex justify-between"
                              >
                                <span>
                                  <strong className="font-mono">{o.id}</strong> ·{' '}
                                  {STAGE_LABELS[o.stage]}
                                </span>
                                <span className="font-semibold">
                                  {formatINR(o.total ?? o.subtotal)}
                                </span>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="font-semibold uppercase text-[#235347]">
                            Saved Addresses ({addresses.length})
                          </div>
                          {addresses.map((a) => (
                            <div
                              key={a.id}
                              className="p-3 rounded-xl bg-white border border-neutral-200"
                            >
                              <strong>{a.label}:</strong> {a.line1}, {a.city} — {a.pincode}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* LIVE WEBSITE PRODUCT PREVIEW MODAL */}
      {previewProduct && (() => {
        const hasColors =
          (previewProduct.hasColorOptions ?? previewProduct.colors.length > 0) &&
          previewProduct.colors.length > 0;
        const hasSizes =
          (previewProduct.hasSizeOptions ?? previewProduct.sizes.length > 0) &&
          previewProduct.sizes.length > 0;
        const activeColor = hasColors
          ? previewProduct.colors[previewColorIdx] || previewProduct.colors[0]
          : null;
        const activeSize = hasSizes
          ? previewProduct.sizes[previewSizeIdx] || previewProduct.sizes[0]
          : null;
        const livePrice =
          previewProduct.basePrice +
          (activeColor?.priceDelta || 0) +
          (activeSize?.priceDelta || 0);
        const gallery = previewProduct.gallery?.length ? previewProduct.gallery : [previewProduct.image];
        return (
          <div
            className="fixed inset-0 z-[3200] bg-[#051F20]/65 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setPreviewProduct(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Website Product Preview"
          >
            <div
              className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#8EB69B]/50 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="sticky top-0 z-10 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3"
                style={{ background: 'linear-gradient(90deg, #235347 0%, #0b2b26 100%)' }}
              >
                <div className="flex items-center gap-2.5 text-xs font-semibold">
                  <Eye size={15} className="text-[#DAF1DE]" />
                  <span>Live Website Preview — {previewProduct.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/product/${encodeURIComponent(previewProduct.id)}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
                  >
                    Open Full Page <ExternalLink size={12} />
                  </Link>
                  <Link
                    href={`/admin/products/new?edit=${encodeURIComponent(previewProduct.id)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#DAF1DE] text-[#051F20] text-xs font-semibold"
                  >
                    <Pencil size={12} /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPreviewProduct(null)}
                    className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
                    aria-label="Close preview"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-3">
                  <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden bg-[#F4F7F4] border border-[#8EB69B]/35">
                    <img
                      src={gallery[previewImgIdx] || previewProduct.image}
                      alt={previewProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {gallery.length > 1 && (
                    <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
                      {gallery.map((img, i) => (
                        <button
                          key={`${img}-${i}`}
                          type="button"
                          onClick={() => setPreviewImgIdx(i)}
                          className={`w-16 h-14 rounded-xl overflow-hidden border-2 shrink-0 ${
                            previewImgIdx === i ? 'border-[#163832]' : 'border-[#DAF1DE] opacity-70'
                          }`}
                        >
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#F7FBF8] border border-[#DAF1DE] text-[10px] font-semibold uppercase text-[#235347]">
                      {categories.find((c) => c.id === previewProduct.category)?.title ||
                        previewProduct.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DAF1DE] text-[11px] font-semibold text-[#051F20]">
                      <Star size={12} className="fill-[#163832] text-[#163832]" />
                      {Number(previewProduct.rating || 5).toFixed(1)}
                    </span>
                  </div>

                  <h3 className="text-3xl font-semibold text-[#051F20] leading-tight">
                    {previewProduct.name}
                  </h3>

                  <div className="py-3 border-y border-[#DAF1DE] flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-[#051F20] tabular-nums">
                      {formatINR(livePrice)}
                    </span>
                    <span className="text-xs text-[#235347]">incl. taxes</span>
                  </div>

                  <p className="text-sm text-[#235347] leading-relaxed">
                    {previewProduct.description}
                  </p>

                  {hasColors && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#235347]">
                        Color Finish
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        {previewProduct.colors.map((c, idx) => (
                          <button
                            key={c.name}
                            type="button"
                            title={`${c.name} (+₹${c.priceDelta || 0})`}
                            onClick={() => setPreviewColorIdx(idx)}
                            className={`w-9 h-9 rounded-full border transition ${
                              idx === previewColorIdx
                                ? 'ring-2 ring-[#163832] ring-offset-2 border-[#051F20]/30 scale-105'
                                : 'border-[#051F20]/20'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {hasSizes && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#235347]">
                        Size
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {previewProduct.sizes.map((s, idx) => (
                          <button
                            key={s.name}
                            type="button"
                            onClick={() => setPreviewSizeIdx(idx)}
                            className={`px-4 py-2 rounded-xl border text-xs font-semibold transition ${
                              idx === previewSizeIdx
                                ? 'bg-[#051F20] text-white border-[#051F20]'
                                : 'bg-[#F7FBF8] text-[#051F20] border-[#8EB69B]/45'
                            }`}
                          >
                            {s.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="h-12 rounded-xl bg-[#163832] text-white text-sm font-semibold flex items-center justify-center gap-2">
                    <ShoppingBag size={16} />
                    Add to Cart · {formatINR(livePrice)}
                  </div>

                  <div className="rounded-2xl border border-[#DAF1DE] bg-[#F7FBF8] overflow-hidden">
                    <div className="grid grid-cols-3 border-b border-[#DAF1DE] bg-white">
                      {(['specs', 'materials', 'shipping'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setPreviewDetailTab(t)}
                          className={`py-2 text-xs font-semibold capitalize border-b-2 ${
                            previewDetailTab === t
                              ? 'border-[#163832] text-[#051F20]'
                              : 'border-transparent text-[#235347]'
                          }`}
                        >
                          {t === 'specs' ? 'Specifications' : t === 'materials' ? 'Material' : 'Shipping'}
                        </button>
                      ))}
                    </div>
                    <div className="p-4 text-xs text-[#235347] whitespace-pre-line">
                      {previewDetailTab === 'specs'
                        ? previewProduct.specifications ||
                          `Layer Precision: ${previewProduct.precision}\nLead Time: ${previewProduct.leadTime}`
                        : previewDetailTab === 'materials'
                        ? previewProduct.material
                        : `Dispatches in ${previewProduct.leadTime} from New Delhi.`}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {toast && (
        <div
          role="status"
          className="fk-toast-in fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white border border-[#8EB69B] text-[#051F20] shadow-2xl"
        >
          <CheckCircle2 size={16} className="text-[#163832]" />
          <span className="text-xs font-medium">{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            className="text-xs text-[#235347] hover:text-[#051F20]"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7FBF8]" />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
