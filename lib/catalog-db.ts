import fs from 'fs';
import path from 'path';
import { PRODUCTS, DEFAULT_CATEGORIES, Product, CategoryItem } from '@/data/products';

interface CatalogStoreData {
  products: Product[];
  categories: CategoryItem[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'catalog-store.json');

function ensureStore(): CatalogStoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initial: CatalogStoreData = {
      products: PRODUCTS,
      categories: DEFAULT_CATEGORIES,
    };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CatalogStoreData>;
    return {
      products: Array.isArray(parsed.products) ? parsed.products : PRODUCTS,
      categories: Array.isArray(parsed.categories) ? parsed.categories : DEFAULT_CATEGORIES,
    };
  } catch {
    return { products: PRODUCTS, categories: DEFAULT_CATEGORIES };
  }
}

function writeStore(data: CatalogStoreData) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getAllProducts(category?: string): Product[] {
  const { products } = ensureStore();
  if (!category || category === 'all') return products;
  return products.filter((p) => p.category === category);
}

export function getProductById(id: string): Product | null {
  const { products } = ensureStore();
  return products.find((p) => p.id === id) || null;
}

export function createProduct(input: Partial<Product>): Product {
  const store = ensureStore();
  const baseSlug = slugify(input.name || 'product') || 'product';
  let id = input.id ? slugify(input.id) : `${baseSlug}-${Date.now().toString(36)}`;
  if (store.products.some((p) => p.id === id)) {
    id = `${baseSlug}-${Date.now().toString(36)}`;
  }

  const gallery =
    Array.isArray(input.gallery) && input.gallery.length > 0
      ? input.gallery.filter(Boolean)
      : input.image
      ? [input.image]
      : ['/images/project-living.jpg'];

  const hasColorOptions =
    typeof input.hasColorOptions === 'boolean'
      ? input.hasColorOptions
      : Array.isArray(input.colors) && input.colors.length > 0;

  const hasSizeOptions =
    typeof input.hasSizeOptions === 'boolean'
      ? input.hasSizeOptions
      : Array.isArray(input.sizes) && input.sizes.length > 0;

  const product: Product = {
    id,
    code: input.code || `FK / ${id.slice(0, 6).toUpperCase()}`,
    name: (input.name || 'Untitled Product').trim(),
    subtitle: (input.subtitle || '').trim(),
    category: (input.category || 'lamps').trim(),
    badge: input.badge,
    basePrice: Math.max(0, Number(input.basePrice) || 0),
    rating: Math.min(5, Math.max(0, Number(input.rating ?? 5.0))),
    reviewsCount: Math.max(0, Number(input.reviewsCount ?? 0)),
    image: input.image || gallery[0],
    gallery,
    description: (input.description || '').trim(),
    material: (input.material || '').trim(),
    specifications: (input.specifications || '').trim(),
    precision: input.precision || '0.16mm Layer Resolution',
    leadTime: input.leadTime || '3–5 Business Days',
    hasColorOptions,
    hasSizeOptions,
    acceptCustomDesign: Boolean(input.acceptCustomDesign),
    colors: hasColorOptions && Array.isArray(input.colors) ? input.colors : [],
    sizes: hasSizeOptions && Array.isArray(input.sizes) ? input.sizes : [],
  };

  store.products = [product, ...store.products];
  writeStore(store);
  return product;
}

export function updateProductById(id: string, patch: Partial<Product>): Product | null {
  const store = ensureStore();
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const current = store.products[idx];
  const hasColorOptions =
    typeof patch.hasColorOptions === 'boolean'
      ? patch.hasColorOptions
      : current.hasColorOptions ?? current.colors.length > 0;

  const hasSizeOptions =
    typeof patch.hasSizeOptions === 'boolean'
      ? patch.hasSizeOptions
      : current.hasSizeOptions ?? current.sizes.length > 0;

  const gallery =
    Array.isArray(patch.gallery) && patch.gallery.length > 0
      ? patch.gallery.filter(Boolean)
      : current.gallery;

  const updated: Product = {
    ...current,
    ...patch,
    id: current.id,
    basePrice: patch.basePrice !== undefined ? Math.max(0, Number(patch.basePrice) || 0) : current.basePrice,
    rating: patch.rating !== undefined ? Math.min(5, Math.max(0, Number(patch.rating))) : current.rating,
    gallery,
    image: patch.image || gallery[0] || current.image,
    hasColorOptions,
    hasSizeOptions,
    acceptCustomDesign:
      patch.acceptCustomDesign !== undefined
        ? Boolean(patch.acceptCustomDesign)
        : Boolean(current.acceptCustomDesign),
    colors: hasColorOptions ? (Array.isArray(patch.colors) ? patch.colors : current.colors) : [],
    sizes: hasSizeOptions ? (Array.isArray(patch.sizes) ? patch.sizes : current.sizes) : [],
  };

  store.products[idx] = updated;
  writeStore(store);
  return updated;
}

export function deleteProductById(id: string): boolean {
  const store = ensureStore();
  const before = store.products.length;
  store.products = store.products.filter((p) => p.id !== id);
  if (store.products.length === before) return false;
  writeStore(store);
  return true;
}

export function getAllCategories(): CategoryItem[] {
  return ensureStore().categories;
}

export function createCategory(input: Partial<CategoryItem>): CategoryItem {
  const store = ensureStore();
  const title = (input.title || 'New Category').trim();
  const baseSlug = slugify(input.id || title) || 'category';
  let id = baseSlug;
  if (store.categories.some((c) => c.id === id)) {
    id = `${baseSlug}-${Date.now().toString(36)}`;
  }

  const category: CategoryItem = {
    id,
    title,
    image: (input.image || '/images/project-living.jpg').trim(),
  };

  store.categories = [...store.categories, category];
  writeStore(store);
  return category;
}

export function updateCategoryById(id: string, patch: Partial<CategoryItem>): CategoryItem | null {
  const store = ensureStore();
  const idx = store.categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const updated: CategoryItem = {
    ...store.categories[idx],
    title: patch.title !== undefined ? patch.title.trim() : store.categories[idx].title,
    image: patch.image !== undefined ? patch.image.trim() : store.categories[idx].image,
    id: store.categories[idx].id,
  };

  store.categories[idx] = updated;
  writeStore(store);
  return updated;
}

export function deleteCategoryById(id: string): boolean {
  const store = ensureStore();
  const before = store.categories.length;
  store.categories = store.categories.filter((c) => c.id !== id);
  if (store.categories.length === before) return false;
  writeStore(store);
  return true;
}
