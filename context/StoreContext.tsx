'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { PRODUCTS, DEFAULT_CATEGORIES, Product, CategoryItem } from '@/data/products';
import type { CustomDesignRequest } from '@/lib/custom-requests-db';

export type { CustomDesignRequest };

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  code: string;
  image: string;
  colorName: string;
  colorHex: string;
  sizeName: string;
  sizeDimensions?: string;
  unitPrice: number;
  qty: number;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  joinedAt: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export type OrderStage = 0 | 1 | 2 | 3 | 4;

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  addressLabel: string;
  trackingCode: string;
  courier: string;
  stage: OrderStage;
  estimatedDelivery: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  active: boolean;
  usedCount: number;
  includeProducts?: string[];
  excludeProducts?: string[];
  includeCategories?: string[];
  excludeCategories?: string[];
  startFrom?: string;
  validTill?: string;
}

interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export type ProfileTab = 'overview' | 'orders' | 'approvals' | 'wishlist' | 'addresses';

interface StoreContextValue {
  products: Product[];
  categories: CategoryItem[];
  refreshCatalog: () => Promise<void>;
  addProduct: (product: Partial<Product> & { name: string }) => Promise<Product | null>;
  updateProduct: (id: string, patch: Partial<Product>) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<void>;
  addCategory: (cat: { title: string; image: string }) => Promise<CategoryItem | null>;
  updateCategory: (id: string, patch: Partial<CategoryItem>) => Promise<CategoryItem | null>;
  deleteCategory: (id: string) => Promise<void>;
  customRequests: CustomDesignRequest[];
  refreshCustomRequests: () => Promise<void>;
  submitCustomRequest: (payload: {
    productId: string;
    productName: string;
    productImage: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    designImage: string;
    designFileName: string;
    instructions: string;
  }) => Promise<CustomDesignRequest | null>;
  quoteCustomRequest: (id: string, quotedAmount: number, adminNote?: string) => Promise<void>;
  rejectCustomRequest: (id: string, adminNote?: string) => Promise<void>;
  orderCustomRequest: (req: CustomDesignRequest, addressLabel: string) => Promise<OrderRecord | null>;
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  wishlistCount: number;
  cartSubtotal: number;
  appliedCoupon: Coupon | null;
  cartDiscount: number;
  cartTotal: number;
  coupons: Coupon[];
  createCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => void;
  toggleCouponActive: (id: string) => void;
  deleteCoupon: (id: string) => void;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeAppliedCoupon: () => void;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  selectedProduct: Product | null;
  toast: ToastState | null;
  user: UserProfile | null;
  usersDirectory: UserProfile[];
  orders: OrderRecord[];
  updateOrderStage: (orderId: string, stage: OrderStage) => void;
  addresses: SavedAddress[];
  isAuthOpen: boolean;
  authMode: 'login' | 'signup';
  isProfileOpen: boolean;
  profileTab: ProfileTab;
  openCart: () => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  openProduct: (productId: string) => void;
  closeProduct: () => void;
  openAuth: (mode?: 'login' | 'signup') => void;
  closeAuth: () => void;
  openProfile: (tab?: ProfileTab) => void;
  closeProfile: () => void;
  setProfileTab: (tab: ProfileTab) => void;
  loginUser: (email: string, name?: string) => void;
  signupUser: (name: string, email: string, phone?: string) => void;
  logoutUser: () => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  addAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  placeOrder: () => OrderRecord | null;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, productName?: string) => void;
  isWishlisted: (productId: string) => boolean;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'formkalp-cart-v2';
const WISHLIST_STORAGE_KEY = 'formkalp-wishlist-v2';
const USER_STORAGE_KEY = 'formkalp-user-v1';
const USERS_DIR_STORAGE_KEY = 'formkalp-users-dir-v1';
const ORDERS_STORAGE_KEY = 'formkalp-orders-v2';
const ADDRESSES_STORAGE_KEY = 'formkalp-addresses-v1';
const COUPONS_STORAGE_KEY = 'formkalp-coupons-v1';

const DEFAULT_USERS: UserProfile[] = [
  {
    name: 'Aryan Nair',
    email: 'aryan@formkalp.com',
    phone: '+91 98110 24501',
    joinedAt: 'December 2026',
  },
  {
    name: 'Aarav Mehta',
    email: 'aarav@studioform.in',
    phone: '+91 98201 11402',
    joinedAt: 'November 2026',
  },
  {
    name: 'Ananya Kapoor',
    email: 'ananya@atelierkapoor.com',
    phone: '+91 99104 77230',
    joinedAt: 'October 2026',
  },
];

const DEFAULT_SAMPLE_ORDERS: OrderRecord[] = [
  {
    id: 'FK-2026-4812',
    createdAt: '24 Dec 2026',
    customerName: 'Aryan Nair',
    customerEmail: 'aryan@formkalp.com',
    items: [
      {
        key: 'origami-lamp__Warm Alabaster__Medium',
        productId: 'origami-lamp',
        name: 'Origami Fold Lamp',
        code: 'FK / LMP / ORG-01',
        image:
          'https://images.unsplash.com/photo-1547908068-085fb1448212?auto=format&fit=crop&w=900&q=85',
        colorName: 'Warm Alabaster',
        colorHex: '#EDE6D6',
        sizeName: 'Medium',
        sizeDimensions: '24 × 24 × 34 cm · 12W',
        unitPrice: 2499,
        qty: 1,
      },
    ],
    subtotal: 2499,
    discount: 0,
    total: 2499,
    addressLabel: 'Home · New Delhi',
    trackingCode: 'BD-FK904812IN',
    courier: 'BlueDart Air Express',
    stage: 3,
    estimatedDelivery: '29 Dec 2026',
  },
  {
    id: 'FK-2026-4795',
    createdAt: '21 Dec 2026',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav@studioform.in',
    items: [
      {
        key: 'katha-incredible-india__Warm Ivory (2700K)__Large',
        productId: 'katha-incredible-india',
        name: 'Katha — Incredible India',
        code: 'KTH / LMP / 02',
        image:
          'https://images.unsplash.com/photo-1652342516776-6e5fd8b871ee?auto=format&fit=crop&w=900&q=85',
        colorName: 'Warm Ivory (2700K)',
        colorHex: '#F3EAD8',
        sizeName: 'Large',
        sizeDimensions: '22 × 22 × 30 cm · 12W',
        unitPrice: 3199,
        qty: 2,
      },
    ],
    subtotal: 6398,
    discount: 640,
    couponCode: 'FORM10',
    total: 5758,
    addressLabel: 'Studio · Mumbai',
    trackingCode: 'DL-FK884795IN',
    courier: 'Delhivery Surface Pro',
    stage: 4,
    estimatedDelivery: '25 Dec 2026',
  },
];

const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'cpn-1',
    code: 'FORM10',
    type: 'percent',
    value: 10,
    minOrder: 1000,
    active: true,
    usedCount: 14,
  },
  {
    id: 'cpn-2',
    code: 'STUDIO500',
    type: 'flat',
    value: 500,
    minOrder: 2500,
    active: true,
    usedCount: 6,
  },
];

const DEFAULT_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Home',
    recipient: 'Aryan Nair',
    phone: '+91 98110 24501',
    line1: 'B-42, Hauz Khas Enclave',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110016',
    isDefault: true,
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [customRequests, setCustomRequests] = useState<CustomDesignRequest[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [usersDirectory, setUsersDirectory] = useState<UserProfile[]>(DEFAULT_USERS);
  const [orders, setOrders] = useState<OrderRecord[]>(DEFAULT_SAMPLE_ORDERS);
  const [addresses, setAddresses] = useState<SavedAddress[]>(DEFAULT_ADDRESSES);
  const [coupons, setCoupons] = useState<Coupon[]>(DEFAULT_COUPONS);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileTab, setProfileTab] = useState<ProfileTab>('overview');

  const [toast, setToast] = useState<ToastState | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const refreshCustomRequests = useCallback(async () => {
    try {
      const res = await fetch('/api/custom-requests', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.requests)) setCustomRequests(data.requests);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
      ]);
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        if (Array.isArray(prodData?.products)) setProducts(prodData.products);
      }
      if (catRes.ok) {
        const catData = await catRes.json();
        if (Array.isArray(catData?.categories)) setCategories(catData.categories);
      }
    } catch {
      // Keep fallback data if network call fails
    }
  }, []);

  // Hydrate catalog from API + user state from localStorage
  useEffect(() => {
    refreshCatalog();
    refreshCustomRequests();
    try {
      const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
      if (Array.isArray(savedCart)) setCart(savedCart);
    } catch (_) {}
    try {
      const savedWishlist = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]');
      if (Array.isArray(savedWishlist)) setWishlist(savedWishlist);
    } catch (_) {}
    try {
      const savedUser = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || 'null');
      if (savedUser && typeof savedUser === 'object') setUser(savedUser);
    } catch (_) {}
    try {
      const savedUsersDir = JSON.parse(localStorage.getItem(USERS_DIR_STORAGE_KEY) || 'null');
      if (Array.isArray(savedUsersDir) && savedUsersDir.length > 0)
        setUsersDirectory(savedUsersDir);
    } catch (_) {}
    try {
      const savedOrders = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || 'null');
      if (Array.isArray(savedOrders)) setOrders(savedOrders);
    } catch (_) {}
    try {
      const savedAddresses = JSON.parse(localStorage.getItem(ADDRESSES_STORAGE_KEY) || 'null');
      if (Array.isArray(savedAddresses) && savedAddresses.length > 0) setAddresses(savedAddresses);
    } catch (_) {}
    try {
      const savedCoupons = JSON.parse(localStorage.getItem(COUPONS_STORAGE_KEY) || 'null');
      if (Array.isArray(savedCoupons)) setCoupons(savedCoupons);
    } catch (_) {}
    setHydrated(true);
  }, []);

  // Persist (products & categories are persisted via API)

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (_) {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch (_) {}
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_STORAGE_KEY);
    } catch (_) {}
  }, [user, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(USERS_DIR_STORAGE_KEY, JSON.stringify(usersDirectory));
    } catch (_) {}
  }, [usersDirectory, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch (_) {}
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ADDRESSES_STORAGE_KEY, JSON.stringify(addresses));
    } catch (_) {}
  }, [addresses, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(coupons));
    } catch (_) {}
  }, [coupons, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Lock body scroll when any modal or drawer is open
  useEffect(() => {
    const anyOpen =
      isCartOpen || isWishlistOpen || Boolean(selectedProductId) || isAuthOpen || isProfileOpen;
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen, isWishlistOpen, selectedProductId, isAuthOpen, isProfileOpen]);

  const showToast = useCallback((message: string, actionLabel?: string, onAction?: () => void) => {
    setToast({ message, actionLabel, onAction });
  }, []);

  const addProduct = useCallback(
    async (newProd: Partial<Product> & { name: string }): Promise<Product | null> => {
      try {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newProd),
        });
        const data = await res.json();
        if (!res.ok || !data?.product) {
          showToast(data?.error || 'Could not create product');
          return null;
        }
        setProducts((prev) => [data.product, ...prev]);
        showToast(`${data.product.name} listed via API`);
        return data.product;
      } catch {
        showToast('Network error while creating product');
        return null;
      }
    },
    [showToast]
  );

  const updateProduct = useCallback(
    async (id: string, patch: Partial<Product>): Promise<Product | null> => {
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (!res.ok || !data?.product) {
          showToast(data?.error || 'Could not update product');
          return null;
        }
        setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
        showToast(`${data.product.name} updated`);
        return data.product;
      } catch {
        showToast('Network error while updating product');
        return null;
      }
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          showToast('Could not delete product');
          return;
        }
        setProducts((prev) => prev.filter((p) => p.id !== id));
        showToast('Product removed from catalog');
      } catch {
        showToast('Network error while deleting product');
      }
    },
    [showToast]
  );

  const addCategory = useCallback(
    async (cat: { title: string; image: string }): Promise<CategoryItem | null> => {
      try {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cat),
        });
        const data = await res.json();
        if (!res.ok || !data?.category) {
          showToast(data?.error || 'Could not create category');
          return null;
        }
        setCategories((prev) => [...prev, data.category]);
        showToast(`${data.category.title} category added`);
        return data.category;
      } catch {
        showToast('Network error while creating category');
        return null;
      }
    },
    [showToast]
  );

  const updateCategory = useCallback(
    async (id: string, patch: Partial<CategoryItem>): Promise<CategoryItem | null> => {
      try {
        const res = await fetch(`/api/categories/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (!res.ok || !data?.category) {
          showToast(data?.error || 'Could not update category');
          return null;
        }
        setCategories((prev) => prev.map((c) => (c.id === id ? data.category : c)));
        showToast(`${data.category.title} updated`);
        return data.category;
      } catch {
        showToast('Network error while updating category');
        return null;
      }
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/categories/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          showToast('Could not delete category');
          return;
        }
        setCategories((prev) => prev.filter((c) => c.id !== id));
        showToast('Category deleted');
      } catch {
        showToast('Network error while deleting category');
      }
    },
    [showToast]
  );

  const submitCustomRequest = useCallback(
    async (payload: {
      productId: string;
      productName: string;
      productImage: string;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      designImage: string;
      designFileName: string;
      instructions: string;
    }): Promise<CustomDesignRequest | null> => {
      try {
        const res = await fetch('/api/custom-requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data?.request) {
          showToast(data?.error || 'Could not submit custom design request');
          return null;
        }
        setCustomRequests((prev) => [data.request, ...prev]);
        showToast('Custom design submitted for approval', 'View Approvals', () => {
          router.push('/profile?tab=approvals');
        });
        return data.request;
      } catch {
        showToast('Network error while submitting custom design');
        return null;
      }
    },
    [showToast, router]
  );

  const quoteCustomRequest = useCallback(
    async (id: string, quotedAmount: number, adminNote?: string) => {
      try {
        const res = await fetch(`/api/custom-requests/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: 'quoted',
            quotedAmount: Math.max(0, Number(quotedAmount) || 0),
            adminNote: adminNote?.trim() || '',
          }),
        });
        const data = await res.json();
        if (res.ok && data?.request) {
          setCustomRequests((prev) => prev.map((r) => (r.id === id ? data.request : r)));
          showToast(`Quote of ₹${quotedAmount.toLocaleString('en-IN')} sent to customer`);
        }
      } catch {
        showToast('Could not send quote');
      }
    },
    [showToast]
  );

  const rejectCustomRequest = useCallback(
    async (id: string, adminNote?: string) => {
      try {
        const res = await fetch(`/api/custom-requests/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'rejected', adminNote: adminNote?.trim() || '' }),
        });
        const data = await res.json();
        if (res.ok && data?.request) {
          setCustomRequests((prev) => prev.map((r) => (r.id === id ? data.request : r)));
          showToast('Custom request marked as declined');
        }
      } catch {
        showToast('Could not update request');
      }
    },
    [showToast]
  );

  const orderCustomRequest = useCallback(
    async (req: CustomDesignRequest, addressLabel: string): Promise<OrderRecord | null> => {
      const amount = Math.max(0, Number(req.quotedAmount) || 0);
      const orderId = `FK-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const trackingCode = `BD-FK${Math.floor(100000 + Math.random() * 900000)}IN`;
      const newOrder: OrderRecord = {
        id: orderId,
        createdAt: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        customerName: req.customerName,
        customerEmail: req.customerEmail,
        items: [
          {
            key: `custom__${req.id}`,
            productId: req.productId,
            name: `${req.productName} (Custom Design)`,
            code: req.id,
            image: req.designImage || req.productImage,
            colorName: 'Custom Upload',
            colorHex: '#163832',
            sizeName: 'Approved Quote',
            sizeDimensions: req.instructions.slice(0, 48) || 'Custom specification',
            unitPrice: amount,
            qty: 1,
          },
        ],
        subtotal: amount,
        discount: 0,
        total: amount,
        addressLabel,
        trackingCode,
        courier: 'BlueDart Air Express',
        stage: 0,
        estimatedDelivery: '6–8 Business Days',
      };
      setOrders((prev) => [newOrder, ...prev]);

      try {
        const res = await fetch(`/api/custom-requests/${encodeURIComponent(req.id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: 'ordered',
            addressSummary: addressLabel,
            orderId,
          }),
        });
        const data = await res.json();
        if (res.ok && data?.request) {
          setCustomRequests((prev) => prev.map((r) => (r.id === req.id ? data.request : r)));
        }
      } catch {
        // order still created locally
      }

      showToast(`Custom Order ${orderId} confirmed!`, 'Track Order', () => {
        router.push('/profile?tab=orders');
      });
      return newOrder;
    },
    [showToast, router]
  );

  const addToCart = useCallback(
    (item: Omit<CartItem, 'key'>) => {
      const key = `${item.productId}__${item.colorName}__${item.sizeName}`;
      setCart((prev) => {
        const idx = prev.findIndex((entry) => entry.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: Math.min(99, next[idx].qty + item.qty) };
          return next;
        }
        return [...prev, { ...item, key }];
      });
      showToast(`${item.name} added to your cart`, 'View Cart', () => {
        setSelectedProductId(null);
        setIsWishlistOpen(false);
        setIsProfileOpen(false);
        setIsCartOpen(true);
      });
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string, productName?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(
          exists
            ? `${productName || 'Object'} removed from wishlist`
            : `${productName || 'Object'} saved to wishlist`,
          exists ? undefined : 'View Wishlist',
          exists
            ? undefined
            : () => {
                setSelectedProductId(null);
                setIsCartOpen(false);
                setIsWishlistOpen(true);
              }
        );
        return next;
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const registerInDirectory = useCallback((profile: UserProfile) => {
    setUsersDirectory((prev) => {
      const exists = prev.some((u) => u.email.toLowerCase() === profile.email.toLowerCase());
      if (exists) return prev;
      return [profile, ...prev];
    });
  }, []);

  const loginUser = useCallback(
    (email: string, name?: string) => {
      const derivedName =
        name?.trim() ||
        email
          .split('@')[0]
          .replace(/[._-]/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
      const profile: UserProfile = {
        name: derivedName || 'FormKalp Collector',
        email: email.trim(),
        phone: '+91 98110 24501',
        joinedAt: 'December 2026',
      };
      setUser(profile);
      registerInDirectory(profile);
      setIsAuthOpen(false);
      showToast(`Welcome back, ${profile.name}`, 'Open Profile', () => {
        setProfileTab('overview');
        setIsProfileOpen(true);
      });
    },
    [registerInDirectory, showToast]
  );

  const signupUser = useCallback(
    (name: string, email: string, phone?: string) => {
      const profile: UserProfile = {
        name: name.trim(),
        email: email.trim(),
        phone: phone?.trim() || '+91 98110 24501',
        joinedAt: 'December 2026',
      };
      setUser(profile);
      registerInDirectory(profile);
      setIsAuthOpen(false);
      showToast(`Account created for ${name.trim()}`, 'Open Profile', () => {
        setProfileTab('overview');
        setIsProfileOpen(true);
      });
    },
    [registerInDirectory, showToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    setIsProfileOpen(false);
    showToast('Signed out of your FormKalp account');
  }, [showToast]);

  const updateUserProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
      showToast('Profile details updated');
    },
    [showToast]
  );

  const addAddress = useCallback(
    (addr: Omit<SavedAddress, 'id'>) => {
      const id = `addr-${Date.now()}`;
      setAddresses((prev) => {
        const cleaned = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
        return [...cleaned, { ...addr, id }];
      });
      showToast('Delivery address saved');
    },
    [showToast]
  );

  const removeAddress = useCallback((id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  }, []);

  const createCoupon = useCallback(
    (c: Omit<Coupon, 'id' | 'usedCount'>) => {
      const newC: Coupon = {
        ...c,
        code: c.code.trim().toUpperCase(),
        id: `cpn-${Date.now()}`,
        usedCount: 0,
      };
      setCoupons((prev) => [newC, ...prev]);
      showToast(`Coupon ${newC.code} created`);
    },
    [showToast]
  );

  const toggleCouponActive = useCallback((id: string) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  }, []);

  const deleteCoupon = useCallback((id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  const applyCouponCode = useCallback(
    (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      const found = coupons.find((c) => c.code === code && c.active);
      if (!found) return { ok: false, message: 'Invalid or inactive coupon code' };

      const now = Date.now();
      if (found.startFrom) {
        const startTs = new Date(found.startFrom).getTime();
        if (!Number.isNaN(startTs) && now < startTs) {
          return {
            ok: false,
            message: `Coupon starts on ${new Date(found.startFrom).toLocaleString('en-IN')}`,
          };
        }
      }
      if (found.validTill) {
        const endTs = new Date(found.validTill).getTime();
        if (!Number.isNaN(endTs) && now > endTs) {
          return { ok: false, message: 'This coupon has expired' };
        }
      }

      if (cartSubtotal < found.minOrder) {
        return {
          ok: false,
          message: `Minimum order ₹${found.minOrder.toLocaleString('en-IN')} required`,
        };
      }

      const cartProductIds = cart.map((item) => item.productId);
      const cartCategories = cartProductIds
        .map((id) => products.find((p) => p.id === id)?.category)
        .filter((cat): cat is string => Boolean(cat));

      if (found.includeProducts && found.includeProducts.length > 0) {
        const hasIncluded = cartProductIds.some((id) => found.includeProducts!.includes(id));
        if (!hasIncluded) {
          return { ok: false, message: 'Coupon is not valid for the products in your cart' };
        }
      }
      if (found.excludeProducts && found.excludeProducts.length > 0) {
        const allExcluded =
          cartProductIds.length > 0 &&
          cartProductIds.every((id) => found.excludeProducts!.includes(id));
        if (allExcluded) {
          return { ok: false, message: 'Coupon cannot be applied to excluded products' };
        }
      }
      if (found.includeCategories && found.includeCategories.length > 0) {
        const hasIncludedCat = cartCategories.some((cat) => found.includeCategories!.includes(cat));
        if (!hasIncludedCat) {
          return { ok: false, message: 'Coupon is not valid for these product categories' };
        }
      }
      if (found.excludeCategories && found.excludeCategories.length > 0) {
        const allExcludedCat =
          cartCategories.length > 0 &&
          cartCategories.every((cat) => found.excludeCategories!.includes(cat));
        if (allExcludedCat) {
          return { ok: false, message: 'Coupon cannot be applied to excluded categories' };
        }
      }

      setAppliedCoupon(found);
      return { ok: true, message: `Coupon ${found.code} applied!` };
    },
    [coupons, cartSubtotal, cart, products]
  );

  const removeAppliedCoupon = useCallback(() => setAppliedCoupon(null), []);

  const cartDiscount = appliedCoupon
    ? appliedCoupon.type === 'percent'
      ? Math.round((cartSubtotal * appliedCoupon.value) / 100)
      : Math.min(cartSubtotal, appliedCoupon.value)
    : 0;
  const cartTotal = Math.max(0, cartSubtotal - cartDiscount);

  const placeOrder = useCallback(() => {
    if (cart.length === 0) return null;
    const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
    const idNum = Math.floor(1000 + Math.random() * 9000);
    const newOrder: OrderRecord = {
      id: `FK-2026-${idNum}`,
      createdAt: '27 Dec 2026',
      customerName: user?.name || defaultAddr?.recipient || 'Guest Collector',
      customerEmail: user?.email || 'guest@formkalp.com',
      items: [...cart],
      subtotal: cartSubtotal,
      discount: cartDiscount,
      couponCode: appliedCoupon?.code,
      total: cartTotal,
      addressLabel: defaultAddr
        ? `${defaultAddr.label} · ${defaultAddr.city}`
        : 'New Delhi Studio Pickup',
      trackingCode: `BD-FK${idNum}IN`,
      courier: 'BlueDart Air Express',
      stage: 1,
      estimatedDelivery: '02 Jan 2027',
    };
    setOrders((prev) => [newOrder, ...prev]);
    if (appliedCoupon) {
      setCoupons((prev) =>
        prev.map((c) => (c.id === appliedCoupon.id ? { ...c, usedCount: c.usedCount + 1 } : c))
      );
    }
    setCart([]);
    setAppliedCoupon(null);
    setIsCartOpen(false);
    showToast(`Order ${newOrder.id} confirmed!`, 'Track Order', () => {
      if (!user) {
        loginUser(newOrder.customerEmail, newOrder.customerName);
      }
      setProfileTab('orders');
      setIsProfileOpen(true);
    });
    return newOrder;
  }, [
    cart,
    addresses,
    user,
    cartSubtotal,
    cartDiscount,
    appliedCoupon,
    cartTotal,
    showToast,
    loginUser,
  ]);

  const updateOrderStage = useCallback(
    (orderId: string, stage: OrderStage) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, stage } : o)));
      showToast(`Order ${orderId} status updated`);
    },
    [showToast]
  );

  // Expose window.fkStore bridge so FormLab Katha Studio can add custom items seamlessly
  useEffect(() => {
    (window as unknown as { fkStore?: Record<string, unknown> }).fkStore = {
      addCustomItem: (customItem: {
        id?: string;
        name?: string;
        variant?: string;
        qty?: number;
        price?: number;
        unitPrice?: number;
        size?: string;
        colour?: string;
      }) => {
        if (!customItem || !customItem.name) return;
        const unitPrice = Number.isFinite(customItem.price)
          ? Number(customItem.price)
          : Number.isFinite(customItem.unitPrice)
            ? Number(customItem.unitPrice)
            : 1799;
        addToCart({
          productId: customItem.id || `katha-custom-${Date.now()}`,
          name: customItem.name,
          code: 'KTH / CUSTOM',
          image: '/images/project-living.jpg',
          colorName: customItem.colour || 'Warm White',
          colorHex: '#F3EAD8',
          sizeName: customItem.size || 'Large',
          sizeDimensions: customItem.variant || 'Custom Katha Specification',
          unitPrice,
          qty: Math.max(1, Math.min(99, Number(customItem.qty) || 1)),
        });
        setIsCartOpen(true);
      },
      openDrawer: () => setIsCartOpen(true),
      closeDrawer: () => setIsCartOpen(false),
      renderOrder: () => {},
    };
  }, [addToCart]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const wishlistCount = wishlist.length;
  const selectedProduct = selectedProductId
    ? products.find((p) => p.id === selectedProductId) || null
    : null;

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        refreshCatalog,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        customRequests,
        refreshCustomRequests,
        submitCustomRequest,
        quoteCustomRequest,
        rejectCustomRequest,
        orderCustomRequest,
        cart,
        wishlist,
        cartCount,
        wishlistCount,
        cartSubtotal,
        appliedCoupon,
        cartDiscount,
        cartTotal,
        coupons,
        createCoupon,
        toggleCouponActive,
        deleteCoupon,
        applyCouponCode,
        removeAppliedCoupon,
        isCartOpen,
        isWishlistOpen,
        selectedProduct,
        toast,
        user,
        usersDirectory,
        orders,
        updateOrderStage,
        addresses,
        isAuthOpen,
        authMode,
        isProfileOpen,
        profileTab,
        openCart: () => {
          setIsWishlistOpen(false);
          setIsProfileOpen(false);
          setIsAuthOpen(false);
          setIsCartOpen(true);
        },
        closeCart: () => setIsCartOpen(false),
        openWishlist: () => {
          setIsCartOpen(false);
          setIsProfileOpen(false);
          setIsAuthOpen(false);
          setIsWishlistOpen(true);
        },
        closeWishlist: () => setIsWishlistOpen(false),
        openProduct: (id: string) => {
          setIsCartOpen(false);
          setIsWishlistOpen(false);
          setIsProfileOpen(false);
          setIsAuthOpen(false);
          router.push(`/product/${encodeURIComponent(id)}`);
        },
        closeProduct: () => setSelectedProductId(null),
        openAuth: (mode = 'login') => {
          setAuthMode(mode);
          setIsCartOpen(false);
          setIsWishlistOpen(false);
          setIsProfileOpen(false);
          setIsAuthOpen(true);
        },
        closeAuth: () => setIsAuthOpen(false),
        openProfile: (tab = 'overview') => {
          setProfileTab(tab);
          setIsCartOpen(false);
          setIsWishlistOpen(false);
          setIsAuthOpen(false);
          setIsProfileOpen(false);
          router.push(tab === 'overview' ? '/profile' : `/profile?tab=${tab}`);
        },
        closeProfile: () => setIsProfileOpen(false),
        setProfileTab,
        loginUser,
        signupUser,
        logoutUser,
        updateUserProfile,
        addAddress,
        removeAddress,
        setDefaultAddress,
        placeOrder,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
