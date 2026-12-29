export interface ColorVariation {
  name: string;
  hex: string;
  finish: string;
  priceDelta?: number;
}

export interface SizeVariation {
  name: string;
  dimensions: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: string;
  edition?: 'origami' | 'katha' | 'selfish' | 'monolith';
  badge?: string;
  basePrice: number;
  rating: number;
  reviewsCount: number;
  image: string;
  gallery: string[];
  description: string;
  material: string;
  specifications?: string;
  precision: string;
  leadTime: string;
  hasColorOptions?: boolean;
  hasSizeOptions?: boolean;
  acceptCustomDesign?: boolean;
  colors: ColorVariation[];
  sizes: SizeVariation[];
}

export interface CategoryItem {
  id: string;
  title: string;
  image: string;
}

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'lamps', title: 'Architectural Lamps', image: 'https://images.unsplash.com/photo-1547908068-085fb1448212?auto=format&fit=crop&w=400&q=80' },
  { id: 'homedecor', title: 'Home Decor', image: 'https://images.unsplash.com/photo-1619596660337-9a9c32f956df?auto=format&fit=crop&w=400&q=80' },
  { id: 'office', title: 'Workspace & Desk', image: '/images/exact-furniture-hero.jpg' },
  { id: 'trophies', title: 'Trophy Designs', image: 'https://images.unsplash.com/photo-1752223638233-4c9545333f89?auto=format&fit=crop&w=400&q=80' },
  { id: 'gifting', title: 'Commercial Gifting', image: '/images/hero-concept-to-reality.jpg' },
  { id: 'custom', title: 'Bespoke Studio', image: '/images/hero-architecture.jpg' },
];

export const STORE_CATEGORIES = [
  { id: 'all', label: 'All Objects', countLabel: '14' },
  { id: 'lamps', label: 'Architectural Lamps', countLabel: '05' },
  { id: 'homedecor', label: 'Home Decor', countLabel: '03' },
  { id: 'office', label: 'Workspace & Desk', countLabel: '02' },
  { id: 'trophies', label: 'Trophy Designs', countLabel: '02' },
  { id: 'gifting', label: 'Commercial Gifting', countLabel: '01' },
  { id: 'custom', label: 'Bespoke Studio', countLabel: '01' },
] as const;

export const PRODUCTS: Product[] = [
  {
    id: 'origami-lamp',
    code: 'FK / LMP / ORG-01',
    name: 'Origami Fold Lamp',
    subtitle: 'Faceted architectural ambient luminaire',
    category: 'lamps',
    edition: 'origami',
    badge: 'Bestseller',
    basePrice: 1899,
    rating: 4.9,
    reviewsCount: 48,
    image: 'https://images.unsplash.com/photo-1547908068-085fb1448212?auto=format&fit=crop&w=900&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1547908068-085fb1448212?auto=format&fit=crop&w=900&q=85',
      '/images/project-living.jpg',
      '/images/luxury-feature-interior.jpg',
    ],
    description:
      'A sculptural ambient lamp shaped through computational folded geometry. Its faceted bio-polymer diffuser turns warm LED light into a quiet architectural presence.',
    material: 'Translucent Matte Bio-PLA & Anodized Aluminum Base',
    precision: '0.16mm Layer Resolution',
    leadTime: '3–5 Business Days',
    colors: [
      { name: 'Warm Alabaster', hex: '#EDE6D6', finish: 'Matte Diffuser', priceDelta: 0 },
      { name: 'Obsidian Smoke', hex: '#1E1F22', finish: 'Carbon Matte', priceDelta: 200 },
      { name: 'Terracotta Clay', hex: '#C05A50', finish: 'Mineral Matte', priceDelta: 150 },
      { name: 'RGB Ambient', hex: '#7C5CFF', finish: 'Smart Spectrum', priceDelta: 450 },
    ],
    sizes: [
      { name: 'Small', dimensions: '18 × 18 × 24 cm · 9W', priceDelta: 0 },
      { name: 'Medium', dimensions: '24 × 24 × 34 cm · 12W', priceDelta: 600 },
      { name: 'Gallery', dimensions: '32 × 32 × 46 cm · 15W', priceDelta: 1300 },
    ],
  },
  {
    id: 'katha-incredible-india',
    code: 'KTH / LMP / 02',
    name: 'Katha — Incredible India',
    subtitle: 'Personalised architectural lithophane lamp',
    category: 'lamps',
    edition: 'katha',
    badge: 'Signature Edition',
    basePrice: 2499,
    rating: 5.0,
    reviewsCount: 36,
    image: 'https://images.unsplash.com/photo-1652342516776-6e5fd8b871ee?auto=format&fit=crop&w=900&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1652342516776-6e5fd8b871ee?auto=format&fit=crop&w=900&q=85',
      '/images/luxury-hero-interior.jpg',
    ],
    description:
      'A tribute to iconic Indian architectural heritage, precision-printed as a high-contrast lithophane shade that reveals intricate reliefs only when illuminated.',
    material: 'High-Density Ivory Lithophane Polymer',
    precision: '0.12mm Ultra-Fine Detail',
    leadTime: '4–6 Business Days',
    colors: [
      { name: 'Warm Ivory (2700K)', hex: '#F3EAD8', finish: 'Warm Glow', priceDelta: 0 },
      { name: 'Sandstone Gold', hex: '#D4A359', finish: 'Amber Tone', priceDelta: 200 },
      { name: 'Cool Daylight (5000K)', hex: '#E6EEF5', finish: 'Crisp White', priceDelta: 100 },
    ],
    sizes: [
      { name: 'Standard', dimensions: '16 × 16 × 22 cm · 9W', priceDelta: 0 },
      { name: 'Large', dimensions: '22 × 22 × 30 cm · 12W', priceDelta: 700 },
      { name: 'Collector', dimensions: '28 × 28 × 38 cm · 15W', priceDelta: 1400 },
    ],
  },
  {
    id: 'katha-madhubani',
    code: 'KTH / LMP / 01',
    name: 'Madhubani Light',
    subtitle: 'Folk-art relief luminaire from Katha Series',
    category: 'lamps',
    edition: 'katha',
    badge: 'Limited Run',
    basePrice: 2199,
    rating: 4.8,
    reviewsCount: 29,
    image: 'https://images.unsplash.com/photo-1766615984203-0516baae7574?auto=format&fit=crop&w=900&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1766615984203-0516baae7574?auto=format&fit=crop&w=900&q=85',
      '/images/project-bonsai.jpg',
    ],
    description:
      'Bringing the visual rhythm of traditional Madhubani linework into a contemporary 3D-printed lighting object with crisp shadow projection.',
    material: 'Mineral-Infused Bio-PLA & Brass Collar',
    precision: '0.16mm Layer Resolution',
    leadTime: '4–5 Business Days',
    colors: [
      { name: 'Chalk White', hex: '#F4F1EA', finish: 'Soft Diffusion', priceDelta: 0 },
      { name: 'Sienna Earth', hex: '#A94F3D', finish: 'Textured Matte', priceDelta: 250 },
      { name: 'Charcoal Slate', hex: '#2B2D30', finish: 'Deep Contrast', priceDelta: 250 },
    ],
    sizes: [
      { name: 'Small', dimensions: '16 × 16 × 22 cm · 9W', priceDelta: 0 },
      { name: 'Medium', dimensions: '22 × 22 × 30 cm · 12W', priceDelta: 550 },
    ],
  },
  {
    id: 'selfish-gods',
    code: 'FK / LMP / SG-01',
    name: 'Selfish Gods — No. 01',
    subtitle: 'Collectible sculptural table lamp',
    category: 'lamps',
    edition: 'selfish',
    badge: 'Collector Piece',
    basePrice: 3299,
    rating: 4.9,
    reviewsCount: 19,
    image: 'https://images.unsplash.com/photo-1752223638233-4c9545333f89?auto=format&fit=crop&w=900&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1752223638233-4c9545333f89?auto=format&fit=crop&w=900&q=85',
      '/images/hero-architecture.jpg',
    ],
    description:
      'A bold collectible luminaire with dramatic monolithic ribs and recessed directional glow. Numbered studio edition crafted in New Delhi.',
    material: 'Carbon-Reinforced Polymer & Brushed Steel',
    precision: '0.16mm Layer Resolution',
    leadTime: '5–7 Business Days',
    colors: [
      { name: 'Noir Matte', hex: '#141517', finish: 'Stealth Black', priceDelta: 0 },
      { name: 'Raw Travertine', hex: '#D8CFC2', finish: 'Stone Texture', priceDelta: 300 },
      { name: 'Crimson Oxide', hex: '#9E332B', finish: 'Satin Finish', priceDelta: 350 },
    ],
    sizes: [
      { name: 'Medium', dimensions: '20 × 20 × 32 cm · 12W', priceDelta: 0 },
      { name: 'Monument', dimensions: '28 × 28 × 44 cm · 15W', priceDelta: 1200 },
    ],
  },
  {
    id: 'monolith-table-lamp',
    code: 'FK / LMP / MN-04',
    name: 'Monolith Fluted Lamp',
    subtitle: 'Parametric ribbed column luminaire',
    category: 'lamps',
    edition: 'monolith',
    badge: 'New Arrival',
    basePrice: 2799,
    rating: 4.9,
    reviewsCount: 14,
    image: '/images/project-living.jpg',
    gallery: ['/images/project-living.jpg', '/images/exact-furniture-hero.jpg'],
    description:
      'Inspired by brutalist colonnades, the Monolith Fluted Lamp wraps a warm dimmable core inside 48 precision-extruded vertical flutes.',
    material: 'Architectural Bio-Resin & Matte Ceramic Coat',
    precision: '0.14mm Layer Resolution',
    leadTime: '4–6 Business Days',
    colors: [
      { name: 'Limestone', hex: '#E5DFD3', finish: 'Matte Mineral', priceDelta: 0 },
      { name: 'Graphite', hex: '#2D3035', finish: 'Satin Matte', priceDelta: 200 },
      { name: 'Bronze Mist', hex: '#8C7051', finish: 'Metallic Sheen', priceDelta: 400 },
    ],
    sizes: [
      { name: 'Bedside', dimensions: '15 × 15 × 26 cm · 9W', priceDelta: 0 },
      { name: 'Console', dimensions: '21 × 21 × 38 cm · 12W', priceDelta: 800 },
    ],
  },
  {
    id: 'sculptural-vase',
    code: 'FK / HOME / 001',
    name: 'Sculptural Vessel',
    subtitle: 'Parametric twisted architectural vase',
    category: 'homedecor',
    badge: 'Studio Favorite',
    basePrice: 1499,
    rating: 4.8,
    reviewsCount: 31,
    image: 'https://images.unsplash.com/photo-1619596660337-9a9c32f956df?auto=format&fit=crop&w=900&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1619596660337-9a9c32f956df?auto=format&fit=crop&w=900&q=85',
      '/images/project-chair.jpg',
    ],
    description:
      'A statement spatial vessel with continuous helical ribbing designed for dried botanicals, consoles, and minimalist architectural shelves.',
    material: 'Watertight Matte PETG-Carbon Blend',
    precision: '0.16mm Layer Resolution',
    leadTime: '3–4 Business Days',
    colors: [
      { name: 'Bone White', hex: '#EFECE6', finish: 'Silk Matte', priceDelta: 0 },
      { name: 'Basalt Black', hex: '#1C1D20', finish: 'Velvet Matte', priceDelta: 100 },
      { name: 'Terracotta', hex: '#B85D4E', finish: 'Raw Clay', priceDelta: 150 },
      { name: 'Sage Stone', hex: '#7D8B7E', finish: 'Mineral Matte', priceDelta: 150 },
    ],
    sizes: [
      { name: 'Small', dimensions: '12 × 12 × 20 cm', priceDelta: 0 },
      { name: 'Medium', dimensions: '16 × 16 × 28 cm', priceDelta: 450 },
      { name: 'Tall Floor', dimensions: '22 × 22 × 42 cm', priceDelta: 1100 },
    ],
  },
  {
    id: 'facet-planter',
    code: 'FK / HOME / 002',
    name: 'Facet Geometric Planter',
    subtitle: 'Polygonal architectural planter with tray',
    category: 'homedecor',
    basePrice: 1299,
    rating: 4.7,
    reviewsCount: 24,
    image: 'https://images.unsplash.com/photo-1769738468486-3de85d2dc6b2?auto=format&fit=crop&w=900&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1769738468486-3de85d2dc6b2?auto=format&fit=crop&w=900&q=85',
      '/images/project-bonsai.jpg',
    ],
    description:
      'A crisp triangulated planter paired with a concealed magnetic drainage tray. Engineered to elevate indoor greenery with sharp architectural shadow lines.',
    material: 'UV-Stabilized Matte Architectural Polymer',
    precision: '0.20mm Structural Print',
    leadTime: '3–4 Business Days',
    colors: [
      { name: 'Concrete Grey', hex: '#8A8D91', finish: 'Raw Stone', priceDelta: 0 },
      { name: 'Chalk Ivory', hex: '#F2EFE9', finish: 'Matte', priceDelta: 0 },
      { name: 'Forest Moss', hex: '#3B4D3E', finish: 'Deep Matte', priceDelta: 150 },
    ],
    sizes: [
      { name: 'Desk (4")', dimensions: '11 × 11 × 10 cm', priceDelta: 0 },
      { name: 'Table (6")', dimensions: '16 × 16 × 15 cm', priceDelta: 400 },
      { name: 'Studio (8")', dimensions: '21 × 21 × 20 cm', priceDelta: 850 },
    ],
  },
  {
    id: 'cantilever-bookend',
    code: 'FK / HOME / 003',
    name: 'Cantilever Bookend Pair',
    subtitle: 'Weighted brutalist architectural bookends',
    category: 'homedecor',
    badge: 'New Arrival',
    basePrice: 1999,
    rating: 4.9,
    reviewsCount: 11,
    image: '/images/project-terrace.jpg',
    gallery: ['/images/project-terrace.jpg', '/images/project-chair.jpg'],
    description:
      'Inspired by cantilevered concrete slabs, each bookend features a steel-ballasted core and cork base pad to anchor heavy architectural monographs.',
    material: 'Steel-Core Filled Polymer & Cork Base',
    precision: '0.16mm Layer Resolution',
    leadTime: '4–5 Business Days',
    colors: [
      { name: 'Obsidian', hex: '#18191C', finish: 'Matte Carbon', priceDelta: 0 },
      { name: 'Sandstone', hex: '#D6CCBC', finish: 'Travertine Coat', priceDelta: 200 },
      { name: 'Oxide Red', hex: '#B5473C', finish: 'Architectural Matte', priceDelta: 200 },
    ],
    sizes: [
      { name: 'Standard Pair', dimensions: '14 × 10 × 18 cm (×2)', priceDelta: 0 },
      { name: 'Archival Pair', dimensions: '18 × 12 × 24 cm (×2)', priceDelta: 650 },
    ],
  },
  {
    id: 'modular-organiser',
    code: 'FK / OFFICE / 001',
    name: 'Modular Desk Organiser',
    subtitle: 'Magnetic interlocking architectural desk tray',
    category: 'office',
    badge: 'Workspace Essential',
    basePrice: 1699,
    rating: 4.9,
    reviewsCount: 42,
    image: '/images/exact-furniture-hero.jpg',
    gallery: ['/images/exact-furniture-hero.jpg', '/images/project-chair.jpg'],
    description:
      'A precision-milled modular desktop system with concealed neodymium magnets that snap trays, pen wells, and card docks into a clean grid.',
    material: 'Carbon-Filled Matte Polymer & Micro-Suede Liner',
    precision: '0.16mm Layer Resolution',
    leadTime: '2–4 Business Days',
    colors: [
      { name: 'Stealth Graphite', hex: '#232528', finish: 'Soft-Touch Matte', priceDelta: 0 },
      { name: 'Warm Chalk', hex: '#ECE8DF', finish: 'Matte', priceDelta: 0 },
      { name: 'Walnut & Black', hex: '#5A4032', finish: 'Dual Tone', priceDelta: 300 },
    ],
    sizes: [
      { name: '2-Module Compact', dimensions: '22 × 11 × 4 cm', priceDelta: 0 },
      { name: '4-Module Studio', dimensions: '34 × 16 × 5 cm', priceDelta: 750 },
    ],
  },
  {
    id: 'form-pen-stand',
    code: 'FK / OFFICE / 002',
    name: 'Form Architectural Pen Stand',
    subtitle: 'Weighted geometric desktop monolith',
    category: 'office',
    basePrice: 899,
    rating: 4.8,
    reviewsCount: 27,
    image: '/images/project-chair.jpg',
    gallery: ['/images/project-chair.jpg'],
    description:
      'A compact desk sculpture with a weighted base and chamfered wells for fountain pens, styluses, and precision drafting tools.',
    material: 'Weighted Bio-Polymer & Brass Insert',
    precision: '0.12mm Fine Finish',
    leadTime: '2–3 Business Days',
    colors: [
      { name: 'Graphite', hex: '#26282B', finish: 'Matte', priceDelta: 0 },
      { name: 'Ivory', hex: '#F0ECE3', finish: 'Matte', priceDelta: 0 },
      { name: 'Terracotta', hex: '#C05A50', finish: 'Matte', priceDelta: 100 },
    ],
    sizes: [
      { name: 'Single Well', dimensions: '7 × 7 × 9 cm', priceDelta: 0 },
      { name: 'Triple Well', dimensions: '14 × 7 × 9 cm', priceDelta: 400 },
    ],
  },
  {
    id: 'form-award',
    code: 'FK / TRP / 001',
    name: 'Form Award — 01',
    subtitle: 'Sculptural recognition trophy with brass plaque',
    category: 'trophies',
    badge: 'Institutional',
    basePrice: 2899,
    rating: 5.0,
    reviewsCount: 16,
    image: 'https://images.unsplash.com/photo-1752223638233-4c9545333f89?auto=format&fit=crop&w=900&q=85',
    gallery: ['https://images.unsplash.com/photo-1752223638233-4c9545333f89?auto=format&fit=crop&w=900&q=85'],
    description:
      'A contemporary recognition object with a sharp cantilevered silhouette and laser-engraved anodized metal plate for design awards and milestones.',
    material: 'High-Density Onyx Polymer & Brushed Brass',
    precision: '0.12mm Exhibition Grade',
    leadTime: '5–7 Business Days',
    colors: [
      { name: 'Onyx & Brass', hex: '#1B1C1E', finish: 'Satin + Gold Plate', priceDelta: 0 },
      { name: 'Alabaster & Silver', hex: '#EDEAE2', finish: 'Matte + Steel Plate', priceDelta: 150 },
    ],
    sizes: [
      { name: 'Standard (22 cm)', dimensions: '10 × 10 × 22 cm', priceDelta: 0 },
      { name: 'Grand (30 cm)', dimensions: '13 × 13 × 30 cm', priceDelta: 900 },
    ],
  },
  {
    id: 'parametric-trophy',
    code: 'FK / TRP / 002',
    name: 'Parametric Twist Trophy',
    subtitle: 'Algorithmic layered award sculpture',
    category: 'trophies',
    basePrice: 3199,
    rating: 4.9,
    reviewsCount: 12,
    image: 'https://images.unsplash.com/photo-1766615984203-0516baae7574?auto=format&fit=crop&w=900&q=85',
    gallery: ['https://images.unsplash.com/photo-1766615984203-0516baae7574?auto=format&fit=crop&w=900&q=85'],
    description:
      'An algorithmic recognition sculpture exploring rotational rhythm and light-catching ribs. Custom institution engraving included.',
    material: 'Metallic-Infused Polymer & Weighted Plinth',
    precision: '0.12mm Exhibition Grade',
    leadTime: '5–7 Business Days',
    colors: [
      { name: 'Champagne Bronze', hex: '#9D8259', finish: 'Metallic Silk', priceDelta: 0 },
      { name: 'Obsidian Chrome', hex: '#202226', finish: 'Deep Gloss', priceDelta: 200 },
    ],
    sizes: [
      { name: 'Standard (24 cm)', dimensions: '11 × 11 × 24 cm', priceDelta: 0 },
      { name: 'Grand (34 cm)', dimensions: '14 × 14 × 34 cm', priceDelta: 1100 },
    ],
  },
  {
    id: 'corporate-gift-set',
    code: 'FK / GFT / 001',
    name: 'Corporate Architectural Set',
    subtitle: 'Curated branded desk & lighting gift box',
    category: 'gifting',
    badge: 'Bulk Ready',
    basePrice: 3999,
    rating: 4.9,
    reviewsCount: 22,
    image: '/images/hero-concept-to-reality.jpg',
    gallery: ['/images/hero-concept-to-reality.jpg', '/images/luxury-feature-interior.jpg'],
    description:
      'A bespoke presentation box combining a mini Origami ambient lamp, geometric pen monolith, and custom debossed brand sleeve for teams and clients.',
    material: 'Bio-PLA Objects & Rigid Presentation Box',
    precision: '0.16mm Studio Quality',
    leadTime: '7–10 Business Days',
    colors: [
      { name: 'Monochrome Noir', hex: '#191A1D', finish: 'Executive Matte', priceDelta: 0 },
      { name: 'Ivory & Terracotta', hex: '#EAE4D8', finish: 'Warm Studio', priceDelta: 200 },
    ],
    sizes: [
      { name: 'Single Set', dimensions: '30 × 22 × 12 cm Box', priceDelta: 0 },
      { name: 'Studio Pack (5 Sets)', dimensions: '5× Branded Boxes', priceDelta: 14500 },
    ],
  },
  {
    id: 'custom-object',
    code: 'FK / CUSTOM / 001',
    name: 'Bespoke Object Commission',
    subtitle: 'Custom 3D architectural model or product prototype',
    category: 'custom',
    badge: 'Made to Order',
    basePrice: 4999,
    rating: 5.0,
    reviewsCount: 33,
    image: '/images/hero-architecture.jpg',
    gallery: ['/images/hero-architecture.jpg', '/images/luxury-hero-interior.jpg'],
    description:
      'Work directly with our New Delhi computational design & fabrication studio to prototype architectural scale models, custom luminaires, or limited-edition objects.',
    material: 'Custom Resin, Carbon-PA12, or Bio-PLA',
    precision: 'Up to 0.05mm SLA / 0.12mm FDM',
    leadTime: '7–14 Business Days',
    colors: [
      { name: 'Architectural White', hex: '#F3F1EC', finish: 'Gallery Matte', priceDelta: 0 },
      { name: 'Carbon Black', hex: '#1A1B1E', finish: 'Industrial Matte', priceDelta: 500 },
      { name: 'Custom Pantone', hex: '#C05A50', finish: 'Bespoke Match', priceDelta: 900 },
    ],
    sizes: [
      { name: 'Concept Prototype', dimensions: 'Up to 20 cm³', priceDelta: 0 },
      { name: 'Exhibition Scale', dimensions: 'Up to 40 cm³', priceDelta: 3500 },
    ],
  },
];
