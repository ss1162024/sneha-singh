export const OWNER_ADMIN_EMAIL = 'ss99584736@gmail.com';
export const CATALOG_VERSION = 'suits-only-v2';

export interface SeedCategorySpec {
  name: string;
  slug: string;
  groupName: string;
  description: string;
  displayOrder: number;
}

export interface SeedProductSpec {
  sku: string;
  name: string;
  slug: string;
  categorySlug: string;
  collectionTag: string;
  priceInr: number;
  discountPriceInr: number | null;
  description: string;
  fabric: string;
  embroidery: string;
  occasion: string;
  careInstructions: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isTrending: boolean;
  colors: Array<{ name: string; hex: string }>;
  sizes: string[];
  baseStock: number;
}

export const DEFAULT_SITE_CONTENT = [
  {
    key: 'announcement_bar',
    value:
      'Traditional Indian Suits Starting at ₹1,500 to ₹5,000 · Complimentary Pan-India Shipping Above ₹2,499',
  },
  {
    key: 'hero_kicker',
    value: 'Suit-First Indian Ethnic House · ₹1,500 to ₹5,000',
  },
  {
    key: 'hero_title',
    value: 'Timeless Traditional Indian Suits Tailored for Everyday Grace',
  },
  {
    key: 'hero_subtitle',
    value:
      'Explore handcrafted straight-cut salwar suits, Punjabi Patiala sets, palazzo ensembles, churidar kameez, and flared Anarkali suits—exclusively suits priced from ₹1,500 to ₹5,000.',
  },
  {
    key: 'brand_story_title',
    value: 'Rooted in Indian Suit Heritage, Tailored for Today',
  },
];

export const DEFAULT_COUPONS = [
  {
    code: 'VASTRA10',
    description: '10% off across all traditional suit collections (min. ₹1,500)',
    discountType: 'percentage',
    discountValue: 10,
    minPurchaseInr: 1500,
    maxDiscountInr: 750,
    usageLimit: 500,
  },
  {
    code: 'FESTIVE500',
    description: 'Flat ₹500 off on festive suit orders above ₹3,499',
    discountType: 'fixed',
    discountValue: 500,
    minPurchaseInr: 3499,
    maxDiscountInr: 500,
    usageLimit: 300,
  },
  {
    code: 'SUIT15',
    description: '15% privilege off on suit orders above ₹4,000',
    discountType: 'percentage',
    discountValue: 15,
    minPurchaseInr: 4000,
    maxDiscountInr: 750,
    usageLimit: 200,
  },
];

export const DEMO_CATEGORIES: SeedCategorySpec[] = [
  {
    name: 'Salwar Suit Sets',
    slug: 'salwar-suit-sets',
    groupName: 'Salwar Suit Sets',
    description:
      'Straight-cut, Punjabi, Patiala, Palazzo, and Churidar suit sets tailored in breathable cottons, silk blends, and hand-embroidered dupattas.',
    displayOrder: 1,
  },
  {
    name: 'Salwar Kameez',
    slug: 'salwar-kameez',
    groupName: 'Salwar Kameez',
    description:
      'Traditional, printed, embroidered, and evening salwar kameez ensembles crafted for effortless grace from daytime workwear to festive dinners.',
    displayOrder: 2,
  },
  {
    name: 'Anarkali Suits',
    slug: 'anarkali-suits',
    groupName: 'Anarkali Suits',
    description:
      'Floor-length, Kalidar, and festive Anarkali suits featuring sweeping flares, gota patti borders, and heirloom zari craftsmanship.',
    displayOrder: 3,
  },
  {
    name: 'Additional Collections',
    slug: 'additional-collections',
    groupName: 'Additional Collections',
    description:
      'Office ethnic suits, everyday woven cotton salwar sets, and seasonal handloom capsules crafted for accessible daily style starting at ₹1,500.',
    displayOrder: 4,
  },
];

export const DEMO_PRODUCTS: SeedProductSpec[] = [
  {
    sku: 'YV-SSS-101',
    name: 'Noor-e-Banaras Straight Silk Salwar Suit Set',
    slug: 'noor-e-banaras-straight-silk-salwar-suit-set',
    categorySlug: 'salwar-suit-sets',
    collectionTag: 'Festive Salwar Suit Sets',
    priceInr: 4490,
    discountPriceInr: 3790,
    description:
      'Demo Catalog Piece: Straight-cut royal maroon kurta woven in Chanderi silk blend, paired with tapered silk trousers and an antique gold zari-bordered organza dupatta.',
    fabric: 'Chanderi Silk',
    embroidery: 'Zari',
    occasion: 'Festive',
    careInstructions: 'Dry clean only. Store wrapped in unbleached muslin cloth away from direct sunlight.',
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: true,
    colors: [
      { name: 'Royal Maroon', hex: '#800020' },
      { name: 'Deep Burgundy', hex: '#5C1020' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 14,
  },
  {
    sku: 'YV-SSS-102',
    name: 'Amritsari Phulkari Patiala Suit Set',
    slug: 'amritsari-phulkari-patiala-suit-set',
    categorySlug: 'salwar-suit-sets',
    collectionTag: 'Patiala Suit Sets',
    priceInr: 3490,
    discountPriceInr: 2890,
    description:
      'Demo Catalog Piece: Classic Punjabi Patiala suit crafted in breathable handspun cotton silk with geometric phulkari threadwork across the yoke and scalloped dupatta.',
    fabric: 'Cotton Silk',
    embroidery: 'Threadwork',
    occasion: 'Festive',
    careInstructions: 'Gentle cold hand wash separately or dry clean. Iron on reverse at medium heat.',
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    isTrending: true,
    colors: [
      { name: 'Antique Ivory', hex: '#F3E5AB' },
      { name: 'Sindoor Red', hex: '#9B1B30' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 9,
  },
  {
    sku: 'YV-SSS-103',
    name: 'Jaipur Mulmul Palazzo Suit Set',
    slug: 'jaipur-mulmul-palazzo-kurta-ensemble',
    categorySlug: 'salwar-suit-sets',
    collectionTag: 'Palazzo Suit Sets',
    priceInr: 2290,
    discountPriceInr: 1850,
    description:
      'Demo Catalog Piece: Breezy ivory mulmul cotton suit featuring fine Lucknowi-inspired shadow threadwork and wide-leg flared palazzo trousers.',
    fabric: 'Mulmul Cotton',
    embroidery: 'Chikankari',
    occasion: 'Daily & Office',
    careInstructions: 'Hand wash in cold water with mild detergent. Line dry in shade.',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    isTrending: true,
    colors: [
      { name: 'Ivory Cream', hex: '#FFF8ED' },
      { name: 'Sand Beige', hex: '#D8C7AE' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    baseStock: 18,
  },
  {
    sku: 'YV-SSS-104',
    name: 'Amritsari Royal Brocade Punjabi Salwar Suit',
    slug: 'amritsari-royal-brocade-punjabi-salwar-suit',
    categorySlug: 'salwar-suit-sets',
    collectionTag: 'Punjabi Salwar Suits',
    priceInr: 4190,
    discountPriceInr: 3490,
    description:
      'Demo Catalog Piece: Classic knee-length Punjabi brocade kameez tailored with voluminous pleated salwar, tassel-tipped neckline, and woven Banarasi zari odhani.',
    fabric: 'Banarasi Silk',
    embroidery: 'Zari',
    occasion: 'Festive',
    careInstructions: 'Dry clean only. Keep folded with acid-free tissue along zari borders.',
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: true,
    colors: [
      { name: 'Royal Maroon', hex: '#800020' },
      { name: 'Antique Gold', hex: '#C5A253' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 11,
  },
  {
    sku: 'YV-SSS-105',
    name: 'Nizamabad Handloom Churidar Suit Set',
    slug: 'nizamabad-handloom-churidar-suit-set',
    categorySlug: 'salwar-suit-sets',
    collectionTag: 'Churidar Suit Sets',
    priceInr: 2990,
    discountPriceInr: 2490,
    description:
      'Demo Catalog Piece: Elongated A-line handloom silk-cotton suit tailored with structured sleeve cuffs, fitted gathered churidar trousers, and a bordered Chanderi stole.',
    fabric: 'Maheshwari Silk',
    embroidery: 'Minimal Piping',
    occasion: 'Daily & Office',
    careInstructions: 'Gentle cold wash separately or dry clean. Warm iron on reverse.',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    isTrending: false,
    colors: [
      { name: 'Deep Burgundy', hex: '#5C1020' },
      { name: 'Beige Oat', hex: '#E8DCC8' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    baseStock: 15,
  },
  {
    sku: 'YV-SK-201',
    name: 'Meher Zardozi Velvet Salwar Kameez',
    slug: 'meher-zardozi-velvet-salwar-kameez',
    categorySlug: 'salwar-kameez',
    collectionTag: 'Party-Wear Salwar Kameez',
    priceInr: 4990,
    discountPriceInr: 4490,
    description:
      'Demo Catalog Piece: Opulent deep burgundy micro-velvet kameez embellished with antique dabka and zardozi neckline motifs, finished with a silk churidar.',
    fabric: 'Silk Velvet',
    embroidery: 'Zardozi',
    occasion: 'Party & Evening',
    careInstructions: 'Specialist dry clean only. Steam gently from reverse without pressing velvet pile.',
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: false,
    colors: [
      { name: 'Deep Burgundy', hex: '#5C1020' },
      { name: 'Charcoal Plum', hex: '#3B232B' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    baseStock: 4,
  },
  {
    sku: 'YV-SK-202',
    name: 'Kalamkari Heritage Printed Salwar Kameez',
    slug: 'kalamkari-heritage-printed-salwar-kameez',
    categorySlug: 'salwar-kameez',
    collectionTag: 'Traditional Salwar Kameez',
    priceInr: 2390,
    discountPriceInr: null,
    description:
      'Demo Catalog Piece: Artisanal block-inspired Kalamkari motif kameez in combed Maheshwari cotton silk paired with a contrast maroon straight salwar.',
    fabric: 'Maheshwari Silk',
    embroidery: 'Minimal Piping',
    occasion: 'Daily & Office',
    careInstructions: 'Cold gentle wash or dry clean. Do not soak.',
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    isTrending: false,
    colors: [
      { name: 'Warm Beige', hex: '#E8DCC8' },
      { name: 'Maroon Accent', hex: '#800020' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 16,
  },
  {
    sku: 'YV-SK-203',
    name: 'Suhana Gota Patti Georgette Kameez Set',
    slug: 'suhana-gota-patti-georgette-kameez-set',
    categorySlug: 'salwar-kameez',
    collectionTag: 'Embroidered Salwar Kameez',
    priceInr: 3890,
    discountPriceInr: 3290,
    description:
      'Demo Catalog Piece: Flowing viscose georgette kameez adorned with handcrafted Rajasthani gota patti rosettes and delicate mirror detailing.',
    fabric: 'Georgette',
    embroidery: 'Gota Patti',
    occasion: 'Festive',
    careInstructions: 'Dry clean recommended to preserve metallic gota lustre.',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    isTrending: true,
    colors: [
      { name: 'Crimson Maroon', hex: '#800020' },
      { name: 'Antique Gold', hex: '#C5A253' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    baseStock: 11,
  },
  {
    sku: 'YV-SK-204',
    name: 'Lucknowi Awadhi Cotton Daily Salwar Suit',
    slug: 'lucknowi-awadhi-cotton-daily-salwar-suit',
    categorySlug: 'salwar-kameez',
    collectionTag: 'Embroidered Salwar Kameez',
    priceInr: 1990,
    discountPriceInr: 1690,
    description:
      'Demo Catalog Piece: Airy pure cotton Awadhi salwar kameez featuring delicate white-on-ivory chikankari bootis, breathable straight salwar, and soft malmal dupatta.',
    fabric: 'Mulmul Cotton',
    embroidery: 'Chikankari',
    occasion: 'Daily & Office',
    careInstructions: 'Hand wash cold with mild soap. Dry flat in shade.',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: false,
    colors: [
      { name: 'Ivory Cream', hex: '#FFF8ED' },
      { name: 'Rosewood', hex: '#7A3E48' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 19,
  },
  {
    sku: 'YV-AN-301',
    name: 'Maharani 24-Kali Floor-Length Anarkali Suit',
    slug: 'maharani-24-kali-floor-length-anarkali-suit',
    categorySlug: 'anarkali-suits',
    collectionTag: 'Floor-Length Anarkali Suits',
    priceInr: 5000,
    discountPriceInr: 4890,
    description:
      'Demo Catalog Piece: Architectural 24-panel flared Anarkali suit crafted in Banarasi silk brocade with antique gold zari hemline and sheer tissue dupatta.',
    fabric: 'Banarasi Silk',
    embroidery: 'Zari',
    occasion: 'Festive',
    careInstructions: 'Dry clean only. Hang on padded hanger inside garment bag.',
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: true,
    colors: [
      { name: 'Royal Maroon', hex: '#800020' },
      { name: 'Champagne Gold', hex: '#C5A253' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    baseStock: 7,
  },
  {
    sku: 'YV-AN-302',
    name: 'Chandni Chikankari Organza Anarkali Suit',
    slug: 'chandni-chikankari-organza-anarkali',
    categorySlug: 'anarkali-suits',
    collectionTag: 'Festive Anarkali Suits',
    priceInr: 4790,
    discountPriceInr: 4190,
    description:
      'Demo Catalog Piece: Ethereal ivory organza Anarkali suit layered over a soft cotton-silk lining, intricately embroidered with resham chikankari florals.',
    fabric: 'Organza',
    embroidery: 'Chikankari',
    occasion: 'Festive',
    careInstructions: 'Dry clean only. Steam lightly with protective cloth.',
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: false,
    isTrending: true,
    colors: [
      { name: 'Ivory', hex: '#FFF8ED' },
      { name: 'Rosewood', hex: '#7A3E48' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    baseStock: 3,
  },
  {
    sku: 'YV-AN-303',
    name: 'Ruhani Festive Embroidered Anarkali Suit',
    slug: 'ruhani-festive-embroidered-anarkali-set',
    categorySlug: 'anarkali-suits',
    collectionTag: 'Festive Anarkali Suits',
    priceInr: 4290,
    discountPriceInr: 3690,
    description:
      'Demo Catalog Piece: Flared A-line Anarkali suit in rich raw silk featuring antique mirror work along the bodice and a tasseled Banarasi border dupatta.',
    fabric: 'Raw Silk',
    embroidery: 'Mirror Work',
    occasion: 'Party & Evening',
    careInstructions: 'Dry clean only.',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: false,
    colors: [
      { name: 'Deep Burgundy', hex: '#5C1020' },
      { name: 'Emerald Pine', hex: '#1F4E3D' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 12,
  },
  {
    sku: 'YV-AC-601',
    name: 'Dakshin Handloom Office Ethnic Suit Set',
    slug: 'dakshin-handloom-office-ethnic-kurta-set',
    categorySlug: 'additional-collections',
    collectionTag: 'Office Ethnic Suits',
    priceInr: 2190,
    discountPriceInr: 1790,
    description:
      'Demo Catalog Piece: Structured handloom cotton-linen straight suit with subtle zari selvedge piping and tailored cigarette pants built for all-day workplace comfort.',
    fabric: 'Handloom Cotton',
    embroidery: 'Minimal Piping',
    occasion: 'Daily & Office',
    careInstructions: 'Gentle machine wash cold inside laundry bag. Warm iron.',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: false,
    colors: [
      { name: 'Warm Charcoal', hex: '#292323' },
      { name: 'Beige Oat', hex: '#E8DCC8' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 24,
  },
  {
    sku: 'YV-AC-602',
    name: 'Savera Everyday Woven Linen Salwar Suit',
    slug: 'savera-everyday-woven-linen-salwar-set',
    categorySlug: 'additional-collections',
    collectionTag: 'Daily Wear Suits',
    priceInr: 1850,
    discountPriceInr: 1500,
    description:
      'Demo Catalog Piece: Minimalist woven linen-cotton daily wear salwar suit featuring tonal placket embroidery and lightweight breathable drape.',
    fabric: 'Handloom Cotton',
    embroidery: 'Threadwork',
    occasion: 'Daily & Office',
    careInstructions: 'Cold hand wash separately. Dry flat in shade.',
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    isTrending: false,
    colors: [
      { name: 'Ivory Parchment', hex: '#FFF8ED' },
      { name: 'Burgundy Mist', hex: '#70303E' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 20,
  },
];

export interface SuitSilhouetteItem {
  name: string;
  cutAndDrape: string;
  signatureFabrics: string;
  bestOccasions: string;
  dupattaPairing: string;
  categorySlug: string;
}

export const SUIT_SILHOUETTE_GUIDE: SuitSilhouetteItem[] = [
  {
    name: 'Straight-Cut Salwar Suit',
    cutAndDrape:
      'Clean vertical lines with side slits and tapered cigarette pants or straight salwar that flatter every height and posture.',
    signatureFabrics: 'Chanderi Silk, Handloom Cotton, Maheshwari Silk',
    bestOccasions: 'Office, Festive Dinners, Formal Gatherings',
    dupattaPairing: 'Organza zari-border or lightweight woven stole',
    categorySlug: 'salwar-suit-sets',
  },
  {
    name: 'Punjabi Patiala Suit',
    cutAndDrape:
      'Short fitted kameez paired with generously pleated Patiala salwar offering graceful volume, rhythmic drape, and lively movement.',
    signatureFabrics: 'Cotton Silk, Banarasi Brocade, Raw Silk',
    bestOccasions: 'Lohri, Baisakhi, Family Celebrations, Festive Days',
    dupattaPairing: 'Phulkari-embroidered or tasseled brocade odhani',
    categorySlug: 'salwar-suit-sets',
  },
  {
    name: 'Palazzo Suit Set',
    cutAndDrape:
      'Breathable long kurta balanced with wide-leg flared palazzo trousers for relaxed sophistication during warm Indian summers.',
    signatureFabrics: 'Mulmul Cotton, Georgette, Linen-Cotton',
    bestOccasions: 'Daily & Office, Brunch, Summer Festivities',
    dupattaPairing: 'Scalloped chikankari or contrast malmal dupatta',
    categorySlug: 'salwar-suit-sets',
  },
  {
    name: 'Churidar Kameez',
    cutAndDrape:
      'Elongated sculpted kameez teamed with bias-cut gathered trousers forming neat ankle pleats (churis) for regal poise.',
    signatureFabrics: 'Silk Velvet, Maheshwari Silk, Crepe',
    bestOccasions: 'Evening Parties, Festive Dinners, Office Classic',
    dupattaPairing: 'Sheer tissue or velvet-edged heirloom shawl',
    categorySlug: 'salwar-kameez',
  },
  {
    name: 'Kalidar Anarkali Suit',
    cutAndDrape:
      'Multi-panel bodice (16–24 kalis) fitted at the waist and flaring gracefully toward the ankle for classic festive elegance.',
    signatureFabrics: 'Banarasi Silk, Organza, Raw Silk',
    bestOccasions: 'Diwali, Festive Evenings, Family Milestones',
    dupattaPairing: 'Zari-bordered net or antique tissue veil',
    categorySlug: 'anarkali-suits',
  },
  {
    name: 'Handloom Daily Salwar Suit',
    cutAndDrape:
      'Lightweight everyday straight-cut kurta and soft salwar set built for breathability, easy wash care, and refined daily dressing.',
    signatureFabrics: 'Handloom Cotton, Mulmul Cotton, Linen-Cotton',
    bestOccasions: 'Daily & Office, Travel, Casual Gatherings',
    dupattaPairing: 'Tonal cotton mulmul or zari-selvedge stole',
    categorySlug: 'additional-collections',
  },
];

export interface CraftGuideItem {
  name: string;
  origin: string;
  textureAndWeight: string;
  careNote: string;
}

export const HERITAGE_FABRICS_GUIDE: CraftGuideItem[] = [
  {
    name: 'Chanderi Silk',
    origin: 'Chanderi, Madhya Pradesh',
    textureAndWeight: 'Sheer, feather-light lustre woven with silk warp and fine cotton weft.',
    careNote: 'Dry clean only; store wrapped in unbleached muslin.',
  },
  {
    name: 'Banarasi Brocade',
    origin: 'Varanasi, Uttar Pradesh',
    textureAndWeight: 'Rich woven zari florals and architectural drape suited for festive suits.',
    careNote: 'Fold with zari on the inside; dry clean between seasons.',
  },
  {
    name: 'Maheshwari Silk',
    origin: 'Maheshwar, Madhya Pradesh',
    textureAndWeight: 'Smooth satin finish with signature reversible geometric borders.',
    careNote: 'Cold gentle hand wash or specialist dry clean.',
  },
  {
    name: 'Mulmul Cotton',
    origin: 'Jaipur & Lucknow Clusters',
    textureAndWeight: 'Ultra-soft, breathable weave ideal for humid summers and office suits.',
    careNote: 'Mild cold wash separately; dry in shade.',
  },
  {
    name: 'Raw Silk',
    origin: 'Bengal & Southern Looms',
    textureAndWeight: 'Structured matte slub texture that holds pleats and flares cleanly.',
    careNote: 'Dry clean recommended to maintain crisp silhouette.',
  },
  {
    name: 'Silk Organza',
    origin: 'Artisanal Handloom Units',
    textureAndWeight: 'Crisp, translucent volume ideal for layered Anarkali suits and dupattas.',
    careNote: 'Steam lightly over protective cloth; avoid sharp folds.',
  },
];

export const EMBROIDERY_CRAFT_GUIDE: CraftGuideItem[] = [
  {
    name: 'Zari Weaving',
    origin: 'Varanasi & Surat',
    textureAndWeight: 'Fine metallic antique-gold threads woven directly into borders and butis.',
    careNote: 'Avoid direct perfume spray on metallic threadwork.',
  },
  {
    name: 'Zardozi & Dabka',
    origin: 'Lucknow & Delhi Ateliers',
    textureAndWeight: 'Three-dimensional coiled gold hand-embroidery prized for occasion suits.',
    careNote: 'Store flat in acid-free box; specialist dry clean only.',
  },
  {
    name: 'Gota Patti',
    origin: 'Jaipur & Jodhpur, Rajasthan',
    textureAndWeight: 'Appliquéd metallic ribbons sewn in floral and paisley festive motifs.',
    careNote: 'Dry clean gently and steam only from the reverse side.',
  },
  {
    name: 'Chikankari',
    origin: 'Lucknow, Uttar Pradesh',
    textureAndWeight: 'Delicate hand-stitched shadow work and floral resham motifs on cotton/organza.',
    careNote: 'Gentle cold hand wash inside-out for cotton suits.',
  },
  {
    name: 'Phulkari',
    origin: 'Amritsar & Patiala, Punjab',
    textureAndWeight: 'Dense geometric silk-thread darn stitch radiating vibrant festive warmth.',
    careNote: 'Dry clean or cold wash gently without soaking.',
  },
  {
    name: 'Mirror Work (Shisha)',
    origin: 'Kutch & Rajasthan',
    textureAndWeight: 'Tiny hand-anchored glass discs framed in silk thread for festive sparkle.',
    careNote: 'Hang padded or fold tissue over mirror panels.',
  },
];

export interface OccasionMatrixRow {
  occasion: string;
  filterOccasion: string;
  recommendedSuit: string;
  preferredFabrics: string;
  craftWeight: string;
  typicalRange: string;
}

export const OCCASION_STYLING_MATRIX: OccasionMatrixRow[] = [
  {
    occasion: 'Daily & Office Ethnic Suits',
    filterOccasion: 'Daily & Office',
    recommendedSuit: 'Straight-Cut Cotton, Mulmul Palazzo or Churidar Suit',
    preferredFabrics: 'Handloom Cotton, Mulmul Cotton, Maheshwari',
    craftWeight: 'Minimal piping & shadow chikankari',
    typicalRange: '₹1,500 – ₹2,490',
  },
  {
    occasion: 'Daytime Gatherings & Pujas',
    filterOccasion: 'Festive',
    recommendedSuit: 'Patiala Suit or Kalamkari Salwar Kameez',
    preferredFabrics: 'Cotton Silk, Maheshwari Silk',
    craftWeight: 'Subtle phulkari & printed borders',
    typicalRange: '₹2,390 – ₹3,290',
  },
  {
    occasion: 'Festive & Family Dinners',
    filterOccasion: 'Festive',
    recommendedSuit: 'Straight-Cut Silk, Brocade Punjabi or Gota Kameez',
    preferredFabrics: 'Chanderi Silk, Banarasi Silk, Georgette',
    craftWeight: 'Medium zari & gota patti work',
    typicalRange: '₹2,890 – ₹3,790',
  },
  {
    occasion: 'Evening Parties & Soirées',
    filterOccasion: 'Party & Evening',
    recommendedSuit: 'Velvet Salwar Kameez or Embroidered Anarkali Suit',
    preferredFabrics: 'Silk Velvet, Raw Silk, Organza',
    craftWeight: 'Zardozi neckline & mirror borders',
    typicalRange: '₹3,690 – ₹4,490',
  },
  {
    occasion: 'Grand Festive Anarkali Edit',
    filterOccasion: 'Festive',
    recommendedSuit: '24-Kali Floor-Length or Organza Anarkali Suit',
    preferredFabrics: 'Banarasi Silk, Silk Organza',
    craftWeight: 'Antique zari hemline & resham florals',
    typicalRange: '₹4,190 – ₹5,000',
  },
];
