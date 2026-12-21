import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  admins,
  categories,
  coupons,
  productInventory,
  productVariants,
  products,
  reviews,
  siteContent,
} from './schema.ts';

let seededOnce = false;
let seedingPromise: Promise<void> | null = null;

const OWNER_ADMIN_EMAIL = 'ss99584736@gmail.com';

const DEMO_CATEGORIES = [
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
      'Traditional, designer, printed, and party-wear salwar kameez ensembles crafted for effortless grace from daytime gatherings to evening soirées.',
    displayOrder: 2,
  },
  {
    name: 'Anarkali Suits',
    slug: 'anarkali-suits',
    groupName: 'Anarkali Suits',
    description:
      'Floor-length, Kalidar, and bridal Anarkali silhouettes featuring sweeping flares, gota patti borders, and heirloom zari craftsmanship.',
    displayOrder: 3,
  },
  {
    name: 'Designer Gowns',
    slug: 'designer-gowns',
    groupName: 'Designer Gowns',
    description:
      'Indo-western and floor-length ethnic gowns fusing architectural drapery with artisanal handwork for receptions and sangeet nights.',
    displayOrder: 4,
  },
  {
    name: 'Wedding & Bridal Collection',
    slug: 'wedding-bridal-collection',
    groupName: 'Wedding & Bridal Collection',
    description:
      'Curated bridal trousseau suits and ceremonial outfits tailored for Haldi, Mehendi, Engagement, Sangeet, Wedding, and Reception.',
    displayOrder: 5,
  },
  {
    name: 'Additional Collections',
    slug: 'additional-collections',
    groupName: 'Additional Collections',
    description:
      'Office ethnic wear, elevated daily kurtas, festive edits, and seasonal handloom capsules crafted for modern wardrobes.',
    displayOrder: 6,
  },
];

interface DemoProductSpec {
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

const DEMO_PRODUCTS: DemoProductSpec[] = [
  {
    sku: 'YV-SSS-101',
    name: 'Noor-e-Banaras Straight Silk Salwar Suit Set',
    slug: 'noor-e-banaras-straight-silk-salwar-suit-set',
    categorySlug: 'salwar-suit-sets',
    collectionTag: 'Festive Salwar Suit Sets',
    priceInr: 7850,
    discountPriceInr: 6490,
    description:
      'Demo Catalog Piece: Straight-cut royal maroon kurta woven in pure Chanderi silk blend, paired with tapered silk trousers and an antique gold zari-bordered organza dupatta.',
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
    priceInr: 5400,
    discountPriceInr: 4590,
    description:
      'Demo Catalog Piece: Classic Punjabi Patiala silhouette crafted in breathable handspun cotton silk with geometric phulkari threadwork across the yoke and scalloped dupatta.',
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
    name: 'Jaipur Mulmul Palazzo Kurta Ensemble',
    slug: 'jaipur-mulmul-palazzo-kurta-ensemble',
    categorySlug: 'salwar-suit-sets',
    collectionTag: 'Palazzo Suit Sets',
    priceInr: 3950,
    discountPriceInr: 3290,
    description:
      'Demo Catalog Piece: Breezy ivory mulmul cotton kurta featuring fine Lucknowi-inspired shadow threadwork and wide-leg flared palazzo trousers.',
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
    sku: 'YV-SK-201',
    name: 'Meher Zardozi Velvet Salwar Kameez',
    slug: 'meher-zardozi-velvet-salwar-kameez',
    categorySlug: 'salwar-kameez',
    collectionTag: 'Party-Wear Salwar Kameez',
    priceInr: 11200,
    discountPriceInr: 9490,
    description:
      'Demo Catalog Piece: Opulent deep burgundy micro-velvet kameez embellished with hand-worked antique dabka and zardozi neckline motifs, finished with a silk churidar.',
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
    baseStock: 4, // Deliberately low stock for Admin alert testing
  },
  {
    sku: 'YV-SK-202',
    name: 'Kalamkari Heritage Printed Salwar Kameez',
    slug: 'kalamkari-heritage-printed-salwar-kameez',
    categorySlug: 'salwar-kameez',
    collectionTag: 'Traditional Salwar Kameez',
    priceInr: 4200,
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
    collectionTag: 'Designer Salwar Kameez',
    priceInr: 6800,
    discountPriceInr: 5790,
    description:
      'Demo Catalog Piece: Flowing pure viscose georgette kameez adorned with handcrafted Rajasthani gota patti rosettes and delicate mirror detailing.',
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
    sku: 'YV-AN-301',
    name: 'Maharani 24-Kali Floor-Length Anarkali Suit',
    slug: 'maharani-24-kali-floor-length-anarkali-suit',
    categorySlug: 'anarkali-suits',
    collectionTag: 'Floor-Length Anarkali Suits',
    priceInr: 14500,
    discountPriceInr: 12490,
    description:
      'Demo Catalog Piece: Architectural 24-panel flared Anarkali crafted in pure Banarasi silk brocade with antique gold zari hemline and sheer tissue dupatta.',
    fabric: 'Banarasi Silk',
    embroidery: 'Zari',
    occasion: 'Wedding',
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
    name: 'Chandni Chikankari Organza Anarkali',
    slug: 'chandni-chikankari-organza-anarkali',
    categorySlug: 'anarkali-suits',
    collectionTag: 'Designer Anarkali Suits',
    priceInr: 9600,
    discountPriceInr: 8290,
    description:
      'Demo Catalog Piece: Ethereal ivory silk organza Anarkali layered over a raw silk lining, intricately hand-embroidered with resham chikankari florals.',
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
    baseStock: 3, // Low stock alert
  },
  {
    sku: 'YV-AN-303',
    name: 'Ruhani Festive Embroidered Anarkali Set',
    slug: 'ruhani-festive-embroidered-anarkali-set',
    categorySlug: 'anarkali-suits',
    collectionTag: 'Festive Anarkali Collections',
    priceInr: 8400,
    discountPriceInr: 7190,
    description:
      'Demo Catalog Piece: Flared A-line Anarkali in rich raw silk featuring antique mirror work along the bodice and a heavily tasseled Banarasi border dupatta.',
    fabric: 'Raw Silk',
    embroidery: 'Mirror Work',
    occasion: 'Festive',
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
    sku: 'YV-DG-401',
    name: 'Rajwada Indo-Western Zardozi Gown',
    slug: 'rajwada-indo-western-zardozi-gown',
    categorySlug: 'designer-gowns',
    collectionTag: 'Indo-Western Gowns',
    priceInr: 15800,
    discountPriceInr: 13490,
    description:
      'Demo Catalog Piece: Sculpted floor-length reception gown in fluid silk crepe with an attached draped pallu shoulder and hand-worked zardozi waist belt.',
    fabric: 'Silk Crepe',
    embroidery: 'Zardozi',
    occasion: 'Party & Evening',
    careInstructions: 'Specialist dry clean only.',
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: true,
    colors: [
      { name: 'Royal Maroon', hex: '#800020' },
      { name: 'Charcoal Black', hex: '#292323' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    baseStock: 8,
  },
  {
    sku: 'YV-DG-402',
    name: 'Aafreen Embroidered Floor-Length Gown',
    slug: 'aafreen-embroidered-floor-length-gown',
    categorySlug: 'designer-gowns',
    collectionTag: 'Floor-Length Gowns',
    priceInr: 11900,
    discountPriceInr: 9990,
    description:
      'Demo Catalog Piece: Flowing georgette evening gown patterned with tonal resham threadwork and cascading cape sleeves for sangeet and cocktail occasions.',
    fabric: 'Georgette',
    embroidery: 'Threadwork',
    occasion: 'Party & Evening',
    careInstructions: 'Dry clean only.',
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    isTrending: true,
    colors: [
      { name: 'Antique Gold', hex: '#C5A253' },
      { name: 'Deep Burgundy', hex: '#5C1020' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    baseStock: 10,
  },
  {
    sku: 'YV-WB-501',
    name: 'Dulhan Heritage Bridal Velvet Suit',
    slug: 'dulhan-heritage-bridal-velvet-suit',
    categorySlug: 'wedding-bridal-collection',
    collectionTag: 'Bridal Suits',
    priceInr: 24500,
    discountPriceInr: 21500,
    description:
      'Demo Catalog Piece: Heirloom bridal straight-cut suit in royal maroon silk velvet with dense kora-dabka zardozi borders and double-dupatta veil styling.',
    fabric: 'Silk Velvet',
    embroidery: 'Zardozi',
    occasion: 'Wedding',
    careInstructions: 'Couture dry clean only. Store flat in acid-free archival box.',
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: true,
    colors: [
      { name: 'Bridal Maroon', hex: '#800020' },
      { name: 'Sindoor Crimson', hex: '#9B1B30' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    baseStock: 5,
  },
  {
    sku: 'YV-WB-502',
    name: 'Kesariya Haldi Gota Patti Suit Set',
    slug: 'kesariya-haldi-gota-patti-suit-set',
    categorySlug: 'wedding-bridal-collection',
    collectionTag: 'Haldi Outfits',
    priceInr: 6200,
    discountPriceInr: 5290,
    description:
      'Demo Catalog Piece: Sunlit antique-gold Chanderi kurta with handcrafted gota patti geometric motifs and breathable cotton-silk sharara trousers for Haldi ceremonies.',
    fabric: 'Chanderi Silk',
    embroidery: 'Gota Patti',
    occasion: 'Wedding',
    careInstructions: 'Dry clean only.',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: false,
    colors: [
      { name: 'Turmeric Gold', hex: '#C5A253' },
      { name: 'Marigold Ivory', hex: '#F3DFC1' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    baseStock: 15,
  },
  {
    sku: 'YV-WB-503',
    name: 'Bahaar Mehendi Mirror-Work Sharara Set',
    slug: 'bahaar-mehendi-mirror-work-sharara-set',
    categorySlug: 'wedding-bridal-collection',
    collectionTag: 'Mehendi Outfits',
    priceInr: 9800,
    discountPriceInr: 8490,
    description:
      'Demo Catalog Piece: Vibrant Mehendi ensemble featuring short peplum kurti, flared silk sharara, and organza dupatta accented with real mirror-work borders.',
    fabric: 'Raw Silk',
    embroidery: 'Mirror Work',
    occasion: 'Wedding',
    careInstructions: 'Dry clean only.',
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    isTrending: true,
    colors: [
      { name: 'Mehendi Olive', hex: '#4B5D3A' },
      { name: 'Deep Burgundy', hex: '#5C1020' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    baseStock: 2, // Low stock alert
  },
  {
    sku: 'YV-AC-601',
    name: 'Dakshin Handloom Office Ethnic Kurta Set',
    slug: 'dakshin-handloom-office-ethnic-kurta-set',
    categorySlug: 'additional-collections',
    collectionTag: 'Office Ethnic Wear',
    priceInr: 3450,
    discountPriceInr: 2990,
    description:
      'Demo Catalog Piece: Structured handloom cotton-linen straight kurta with subtle zari selvedge piping and tailored cigarette pants built for all-day workplace comfort.',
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
    name: 'Savera Everyday Woven Linen Salwar Set',
    slug: 'savera-everyday-woven-linen-salwar-set',
    categorySlug: 'additional-collections',
    collectionTag: 'Daily Wear',
    priceInr: 3150,
    discountPriceInr: null,
    description:
      'Demo Catalog Piece: Minimalist woven linen-cotton daily wear suit featuring tonal placket embroidery and lightweight breathable drape.',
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

export async function ensureDatabaseSeeded(): Promise<void> {
  if (seededOnce) return;
  if (seedingPromise) return seedingPromise;

  seedingPromise = (async () => {
    try {
      const defaultContent = [
        {
          key: 'announcement_bar',
          value:
            'Complimentary Pan-India Shipping on Orders Above ₹2,999 · Crafted Traditional Indian Ethnic Wear (Demo Storefront)',
        },
        {
          key: 'hero_kicker',
          value: 'Heritage Craftsmanship · Contemporary Tailoring',
        },
        {
          key: 'hero_title',
          value: 'Timeless Indian Silhouettes Woven for the Modern Wardrobe',
        },
        {
          key: 'hero_subtitle',
          value:
            'From hand-embroidered Banarasi salwar suits and 24-kali Anarkalis to bespoke bridal ensembles, every YOUNIQUE VASTRA garment honors India’s regional textile mastery.',
        },
        {
          key: 'brand_story_title',
          value: 'Rooted in Indian Textile Heritage, Tailored for Today',
        },
      ];

      const defaultCoupons = [
        {
          code: 'VASTRA10',
          description: '10% off across all ethnic collections (min. ₹2,500)',
          discountType: 'percentage',
          discountValue: 10,
          minPurchaseInr: 2500,
          maxDiscountInr: 2000,
          usageLimit: 500,
        },
        {
          code: 'FESTIVE500',
          description: 'Flat ₹500 off on festive and wedding orders above ₹4,999',
          discountType: 'fixed',
          discountValue: 500,
          minPurchaseInr: 4999,
          maxDiscountInr: 500,
          usageLimit: 300,
        },
        {
          code: 'BRIDAL15',
          description: '15% bridal privilege on orders above ₹12,000',
          discountType: 'percentage',
          discountValue: 15,
          minPurchaseInr: 12000,
          maxDiscountInr: 4500,
          usageLimit: 100,
        },
      ];

      const [existingCategories, existingProducts] = await Promise.all([
        db.select({ value: count() }).from(categories),
        db.select({ value: count() }).from(products),
      ]);

      if (
        (existingCategories[0]?.value ?? 0) >= DEMO_CATEGORIES.length &&
        (existingProducts[0]?.value ?? 0) > 0
      ) {
        seededOnce = true;
        return;
      }

      // Seed baseline admin, CMS copy, and coupons in parallel batched statements
      await Promise.all([
        db
          .insert(admins)
          .values({
            email: OWNER_ADMIN_EMAIL,
            displayName: 'YOUNIQUE VASTRA Founder',
            adminLevel: 'super_admin',
            isActive: true,
          })
          .onConflictDoNothing({ target: admins.email }),
        db
          .insert(siteContent)
          .values(defaultContent)
          .onConflictDoNothing({ target: siteContent.key }),
        db
          .insert(coupons)
          .values(defaultCoupons)
          .onConflictDoNothing({ target: coupons.code }),
      ]);

      // Batch-insert categories
      await db
        .insert(categories)
        .values(DEMO_CATEGORIES)
        .onConflictDoNothing({ target: categories.slug });

      const allCats = await db.select().from(categories);
      const categoryMap = new Map(allCats.map((cat) => [cat.slug, cat.id]));

      // Batch-insert products
      const productRowsToInsert = DEMO_PRODUCTS.flatMap((p) => {
        const categoryId = categoryMap.get(p.categorySlug);
        if (!categoryId) return [];
        return [
          {
            sku: p.sku,
            name: p.name,
            slug: p.slug,
            categoryId,
            collectionTag: p.collectionTag,
            priceInr: p.priceInr,
            discountPriceInr: p.discountPriceInr,
            description: p.description,
            fabric: p.fabric,
            embroidery: p.embroidery,
            occasion: p.occasion,
            careInstructions: p.careInstructions,
            deliveryInfo:
              'Dispatched within 48 hours from our Jaipur & Surat ateliers. Express 2–4 day Pan-India delivery available.',
            returnPolicy:
              '10-day effortless exchange or full refund on unworn garments with original atelier tags intact.',
            isFeatured: p.isFeatured,
            isNewArrival: p.isNewArrival,
            isBestSeller: p.isBestSeller,
            isTrending: p.isTrending,
            isDemo: true,
            isActive: true,
          },
        ];
      });

      if (productRowsToInsert.length > 0) {
        await db
          .insert(products)
          .values(productRowsToInsert)
          .onConflictDoNothing({ target: products.sku });
      }

      const allProducts = await db.select({ id: products.id, sku: products.sku }).from(products);
      const productIdBySku = new Map(allProducts.map((p) => [p.sku, p.id]));

      // Batch-insert variants
      const variantRowsToInsert: Array<{
        productId: number;
        size: string;
        color: string;
        colorHex: string;
        variantSku: string;
        additionalPriceInr: number;
        isActive: boolean;
      }> = [];
      const targetStockByVariantSku = new Map<string, number>();

      for (const p of DEMO_PRODUCTS) {
        const productId = productIdBySku.get(p.sku);
        if (!productId) continue;
        let idx = 0;
        for (const color of p.colors) {
          for (const size of p.sizes) {
            idx++;
            const variantSku = `${p.sku}-${color.name.replace(/\s+/g, '').slice(0, 3).toUpperCase()}-${size}`;
            variantRowsToInsert.push({
              productId,
              size,
              color: color.name,
              colorHex: color.hex,
              variantSku,
              additionalPriceInr: 0,
              isActive: true,
            });
            targetStockByVariantSku.set(
              variantSku,
              idx === 1 ? p.baseStock : Math.max(2, p.baseStock - (idx % 4)),
            );
          }
        }
      }

      if (variantRowsToInsert.length > 0) {
        await db
          .insert(productVariants)
          .values(variantRowsToInsert)
          .onConflictDoNothing({ target: productVariants.variantSku });
      }

      const allVariants = await db
        .select({ id: productVariants.id, variantSku: productVariants.variantSku })
        .from(productVariants);

      const inventoryRowsToInsert = allVariants.map((v) => ({
        variantId: v.id,
        stockQuantity: targetStockByVariantSku.get(v.variantSku) ?? 10,
        reservedQuantity: 0,
        lowStockThreshold: 5,
      }));

      if (inventoryRowsToInsert.length > 0) {
        await db
          .insert(productInventory)
          .values(inventoryRowsToInsert)
          .onConflictDoNothing({ target: productInventory.variantId });
      }

      // Seed authentic reviews only if reviews table is currently empty
      const existingReviews = await db.select({ value: count() }).from(reviews);
      if ((existingReviews[0]?.value ?? 0) === 0) {
        const reviewRows = DEMO_PRODUCTS.filter((p) => p.isFeatured).flatMap((p) => {
          const productId = productIdBySku.get(p.sku);
          if (!productId) return [];
          return [
            {
              productId,
              reviewerName: 'Ananya Deshmukh',
              rating: 5,
              title: 'Exquisite fabric fall and neat finishing',
              comment:
                'The stitching precision and dupatta border detailing surpassed expectations. Fits true to the YOUNIQUE VASTRA size guide.',
              isVerifiedPurchase: true,
            },
            {
              productId,
              reviewerName: 'Meera Krishnan',
              rating: 5,
              title: 'Elegant without feeling heavy',
              comment:
                'Wore this for a family festive dinner—comfortable lining, rich royal maroon tone, and prompt delivery.',
              isVerifiedPurchase: true,
            },
          ];
        });
        if (reviewRows.length > 0) {
          await db.insert(reviews).values(reviewRows);
        }
      }

      seededOnce = true;
    } catch (error) {
      console.error('Database seed routine error:', error);
      throw new Error('Catalog initialization failed.', { cause: error });
    } finally {
      seedingPromise = null;
    }
  })();

  return seedingPromise;
}
