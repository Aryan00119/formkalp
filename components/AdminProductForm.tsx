'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Upload, Plus, Save, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { Product, ColorVariation, SizeVariation } from '@/data/products';

interface AdminProductFormProps {
  editProductId?: string | null;
}

export default function AdminProductForm({ editProductId }: AdminProductFormProps) {
  const router = useRouter();
  const { products, categories, addProduct, updateProduct, toast, dismissToast } = useStore();

  const existingProduct = editProductId
    ? products.find((p) => p.id === editProductId) || null
    : null;

  const isEdit = Boolean(editProductId);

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
  const [pAcceptCustomDesign, setPAcceptCustomDesign] = useState(false);
  const [pSizes, setPSizes] = useState<SizeVariation[]>([
    { name: 'Standard', dimensions: '18 × 18 × 24 cm', priceDelta: 0 },
    { name: 'Large', dimensions: '26 × 26 × 34 cm', priceDelta: 700 },
  ]);
  const [newSizeName, setNewSizeName] = useState('');
  const [newSizeDims, setNewSizeDims] = useState('');
  const [newSizePrice, setNewSizePrice] = useState('0');
  const [isSaving, setIsSaving] = useState(false);
  const [initializedEditId, setInitializedEditId] = useState<string | null>(null);

  useEffect(() => {
    if (!editProductId && categories.length > 0 && !categories.some((c) => c.id === pCategory)) {
      setPCategory(categories[0].id);
    }
  }, [editProductId, categories, pCategory]);

  useEffect(() => {
    if (!editProductId || !existingProduct || initializedEditId === editProductId) return;
    setPName(existingProduct.name);
    setPCode(existingProduct.code);
    setPSubtitle(existingProduct.subtitle || '');
    setPCategory(existingProduct.category);
    setPPrice(String(existingProduct.basePrice));
    setPRating(String(existingProduct.rating));
    const gallery = existingProduct.gallery?.length
      ? existingProduct.gallery
      : [existingProduct.image];
    setPImage(existingProduct.image || gallery[0]);
    setPGallery(gallery);
    setPDesc(existingProduct.description || '');
    setPMaterial(existingProduct.material || '');
    setPSpecs(
      existingProduct.specifications ||
        `Layer Resolution: ${existingProduct.precision}\nLead Time: ${existingProduct.leadTime}`
    );
    const hasColors =
      (existingProduct.hasColorOptions ?? existingProduct.colors.length > 0) &&
      existingProduct.colors.length > 0;
    const hasSizes =
      (existingProduct.hasSizeOptions ?? existingProduct.sizes.length > 0) &&
      existingProduct.sizes.length > 0;
    setPHasColors(hasColors);
    setPColors(existingProduct.colors || []);
    setPHasSizes(hasSizes);
    setPSizes(existingProduct.sizes || []);
    setPAcceptCustomDesign(Boolean(existingProduct.acceptCustomDesign));
    setInitializedEditId(editProductId);
  }, [editProductId, existingProduct, initializedEditId]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    setIsSaving(true);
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
      acceptCustomDesign: pAcceptCustomDesign,
      colors: pHasColors ? pColors : [],
      sizes: pHasSizes ? pSizes : [],
    };

    const result =
      isEdit && editProductId ? await updateProduct(editProductId, payload) : await addProduct(payload);
    setIsSaving(false);
    if (result) {
      router.push('/admin?tab=products');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FBF8] text-[#051F20]">
      <header
        className="w-full sticky top-0 z-30 text-white shadow-sm"
        style={{ background: 'linear-gradient(90deg, #235347 0%, #0b2b26 100%)' }}
      >
        <div className="max-w-[1120px] mx-auto px-6 h-[64px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/admin?tab=products"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition"
            >
              <ArrowLeft size={14} />
              Back to Products
            </Link>
            <div className="hidden sm:block h-5 w-px bg-white/20" />
            <span className="text-sm font-semibold tracking-wide">
              {isEdit ? 'Edit Product' : 'Add New Product'}
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#DAF1DE]/80 font-semibold">
            FORMKALP ADMIN
          </span>
        </div>
      </header>

      <main className="max-w-[1120px] mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#051F20]"
                style={{ color: '#051F20', WebkitTextFillColor: '#051F20' }}
              >
                {isEdit ? `Edit: ${existingProduct?.name || 'Product'}` : 'Add New Product'}
              </h1>
              <p className="text-sm text-[#235347] mt-1">
                Fill in all product details, pricing variations, images, and category to publish via API.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                href="/admin?tab=products"
                className="px-4 py-2.5 rounded-xl bg-white border border-neutral-200 text-xs font-semibold text-[#235347] hover:text-[#051F20] transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-[#163832] hover:bg-[#0B2B26] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 transition shadow-sm"
              >
                {isEdit ? <Save size={15} /> : <Plus size={15} />}
                {isSaving ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Product'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Basic Info + Description + Specs + Material */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl bg-white border border-neutral-200 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-[#051F20]">Basic Information</h2>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                    2. Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Voronoi Pendant Luminaire"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                    3. Description
                  </label>
                  <textarea
                    rows={4}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Detailed architectural & craft description..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                      7. Amount (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                      6. Rating (0–5)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      value={pRating}
                      onChange={(e) => setPRating(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                      10. Category
                    </label>
                    <select
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm font-semibold"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                      9. Material
                    </label>
                    <input
                      type="text"
                      value={pMaterial}
                      onChange={(e) => setPMaterial(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                      SKU Code
                    </label>
                    <input
                      type="text"
                      value={pCode}
                      onChange={(e) => setPCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#235347] mb-1">
                    8. Specifications
                  </label>
                  <textarea
                    rows={4}
                    value={pSpecs}
                    onChange={(e) => setPSpecs(e.target.value)}
                    placeholder="Layer Resolution: 0.16mm&#10;Weight: 420g&#10;Lead Time: 3–5 Days"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-sm"
                  />
                </div>

                {/* Accept Custom Design Checkbox */}
                <label className="flex items-start gap-3 p-4 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/60 cursor-pointer hover:bg-[#DAF1DE]/40 transition">
                  <input
                    type="checkbox"
                    checked={pAcceptCustomDesign}
                    onChange={(e) => setPAcceptCustomDesign(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-[#163832] rounded shrink-0"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#051F20]">
                      Accept custom Design
                    </div>
                    <div className="text-xs text-[#235347] mt-0.5">
                      Show &ldquo;Want Custom Design? Upload your Design&rdquo; on the product page so buyers can submit artwork and instructions for admin quote approval.
                    </div>
                  </div>
                </label>
              </div>

              {/* 4. Color Option */}
              <div className="rounded-2xl bg-white border border-neutral-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#051F20]">4. Color Option</h2>
                    <p className="text-xs text-[#235347]">Enable color swatches and color-wise pricing.</p>
                  </div>
                  <div className="inline-flex rounded-lg bg-[#F8FAFC] border border-neutral-200 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setPHasColors(true)}
                      className={`px-3.5 py-1.5 rounded-md transition ${
                        pHasColors ? 'bg-[#163832] text-white' : 'text-[#235347]'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setPHasColors(false)}
                      className={`px-3.5 py-1.5 rounded-md transition ${
                        !pHasColors ? 'bg-[#163832] text-white' : 'text-[#235347]'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>

                {pHasColors && (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      {pColors.map((c, idx) => (
                        <div
                          key={`${c.name}-${idx}`}
                          className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#F7FBF8] border border-[#DAF1DE] text-xs"
                        >
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span className="font-semibold text-[#051F20] truncate">{c.name}</span>
                          </span>
                          <span className="inline-flex items-center gap-3 shrink-0">
                            <span className="text-[#235347] font-semibold tabular-nums">
                              +₹{c.priceDelta || 0}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPColors((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-rose-600 hover:text-rose-700 font-bold"
                            >
                              ×
                            </button>
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={newColorName}
                        onChange={(e) => setNewColorName(e.target.value)}
                        placeholder="Color name"
                        className="col-span-5 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                      />
                      <input
                        type="number"
                        value={newColorPrice}
                        onChange={(e) => setNewColorPrice(e.target.value)}
                        placeholder="+₹ Price"
                        className="col-span-3 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                      />
                      <input
                        type="color"
                        value={newColorHex}
                        onChange={(e) => setNewColorHex(e.target.value)}
                        className="col-span-2 w-full h-9 rounded-xl border border-neutral-200 cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newColorName.trim()) return;
                          setPColors((prev) => [
                            ...prev,
                            {
                              name: newColorName.trim(),
                              hex: newColorHex,
                              finish: 'Matte',
                              priceDelta: Math.max(0, Number(newColorPrice) || 0),
                            },
                          ]);
                          setNewColorName('');
                          setNewColorPrice('0');
                        }}
                        className="col-span-2 rounded-xl bg-[#163832] text-white text-xs font-semibold"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 5. Size Variations */}
              <div className="rounded-2xl bg-white border border-neutral-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#051F20]">5. Size Variations</h2>
                    <p className="text-xs text-[#235347]">Enable sizes and size-wise pricing.</p>
                  </div>
                  <div className="inline-flex rounded-lg bg-[#F8FAFC] border border-neutral-200 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setPHasSizes(true)}
                      className={`px-3.5 py-1.5 rounded-md transition ${
                        pHasSizes ? 'bg-[#163832] text-white' : 'text-[#235347]'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setPHasSizes(false)}
                      className={`px-3.5 py-1.5 rounded-md transition ${
                        !pHasSizes ? 'bg-[#163832] text-white' : 'text-[#235347]'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>

                {pHasSizes && (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      {pSizes.map((s, idx) => (
                        <div
                          key={`${s.name}-${idx}`}
                          className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#F7FBF8] border border-[#DAF1DE] text-xs"
                        >
                          <span className="text-[#051F20] truncate">
                            <strong>{s.name}</strong>{' '}
                            <span className="text-[#235347]">({s.dimensions})</span>
                          </span>
                          <span className="inline-flex items-center gap-3 shrink-0">
                            <span className="text-[#235347] font-semibold tabular-nums">
                              +₹{s.priceDelta || 0}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPSizes((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-rose-600 hover:text-rose-700 font-bold"
                            >
                              ×
                            </button>
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={newSizeName}
                        onChange={(e) => setNewSizeName(e.target.value)}
                        placeholder="Size name"
                        className="col-span-4 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                      />
                      <input
                        type="text"
                        value={newSizeDims}
                        onChange={(e) => setNewSizeDims(e.target.value)}
                        placeholder="Dimensions"
                        className="col-span-3 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                      />
                      <input
                        type="number"
                        value={newSizePrice}
                        onChange={(e) => setNewSizePrice(e.target.value)}
                        placeholder="+₹ Price"
                        className="col-span-3 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newSizeName.trim()) return;
                          setPSizes((prev) => [
                            ...prev,
                            {
                              name: newSizeName.trim(),
                              dimensions: newSizeDims.trim() || '20 × 20 × 28 cm',
                              priceDelta: Math.max(0, Number(newSizePrice) || 0),
                            },
                          ]);
                          setNewSizeName('');
                          setNewSizeDims('');
                          setNewSizePrice('0');
                        }}
                        className="col-span-2 rounded-xl bg-[#163832] text-white text-xs font-semibold"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: 1. Images Manager */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl bg-white border border-neutral-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#051F20]">1. Product Images</h2>
                    <p className="text-xs text-[#235347]">Click any thumbnail to set primary image.</p>
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DAF1DE] border border-[#8EB69B] text-xs font-semibold text-[#051F20]">
                    <Upload size={13} />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {pImage && (
                  <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#F4F7F4] border border-[#DAF1DE]">
                    <img src={pImage} alt="Primary preview" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Paste image URL & click Add"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-neutral-200 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const url = newImageUrl.trim();
                      if (!url) return;
                      setPGallery((prev) => [...prev, url]);
                      if (!pImage) setPImage(url);
                      setNewImageUrl('');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#163832] text-white text-xs font-semibold"
                  >
                    + Add
                  </button>
                </div>

                {pGallery.length > 0 && (
                  <div className="grid grid-cols-4 gap-2.5">
                    {pGallery.map((img, idx) => {
                      const isPrimary = img === pImage;
                      return (
                        <div
                          key={`${img}-${idx}`}
                          className={`relative rounded-xl overflow-hidden border-2 aspect-square ${
                            isPrimary ? 'border-[#163832]' : 'border-neutral-200'
                          }`}
                        >
                          <img
                            src={img}
                            alt=""
                            onClick={() => setPImage(img)}
                            className="w-full h-full object-cover cursor-pointer"
                            title="Set as primary image"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = pGallery.filter((_, i) => i !== idx);
                              setPGallery(next);
                              if (isPrimary) setPImage(next[0] || '');
                            }}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </main>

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
