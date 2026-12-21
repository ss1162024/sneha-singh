export const OWNER_ADMIN_EMAIL = 'ss99584736@gmail.com';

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
      'From hand-embroidered Banarasi salwar suits, Punjabi Patiala ensembles, and 24-kali Anarkalis to bespoke bridal suits, every YOUNIQUE VASTRA garment honors India’s regional textile mastery.',
  },
  {
    key: 'brand_story_title',
    value: 'Rooted in Indian Textile Heritage, Tailored for Today',
  },
];

export const DEFAULT_COUPONS = [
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

export const DEMO_PRODUCTS: SeedProductSpec[] = [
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
    sku: 'YV-SSS-104',
    name: 'Amritsari Royal Brocade Punjabi Salwar Suit',
    slug: 'amritsari-royal-brocade-punjabi-salwar-suit',
    categorySlug: 'salwar-suit-sets',
    collectionTag: 'Punjabi Salwar Suits',
    priceInr: 6900,
    discountPriceInr: 5890,
    description:
      'Demo Catalog Piece: Classic knee-length Punjabi brocade kameez tailored with voluminous pleated salwar, tassel-tipped neckline, and woven Banarasi zari odhani.',
    fabric: 'Banarasi Silk',
    embroidery: 'Zari',
    occasion: 'Festive',
    careInstructions: 'Dry clean only. Keep folded with acid-free tissue along zari borders.',
    isFeatured: false,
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
    priceInr: 5100,
    discountPriceInr: 4390,
    description:
      'Demo Catalog Piece: Elongated A-line handloom silk-cotton kurta tailored with structured sleeve cuffs, fitted gathered churidar trousers, and a bordered Chanderi stole.',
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
    baseStock: 4,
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
    sku: 'YV-SK-204',
    name: 'Lucknowi Awadhi Cotton Daily Salwar Suit',
    slug: 'lucknowi-awadhi-cotton-daily-salwar-suit',
    categorySlug: 'salwar-kameez',
    collectionTag: 'Embroidered Salwar Kameez',
    priceInr: 3650,
    discountPriceInr: 3150,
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
    baseStock: 3,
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
    baseStock: 2,
  },
  {
    sku: 'YV-WB-504',
    name: 'Jodhpur Sangeet Gota Patti Sharara Suit Set',
    slug: 'jodhpur-sangeet-gota-patti-sharara-suit-set',
    categorySlug: 'wedding-bridal-collection',
    collectionTag: 'Sangeet Outfits',
    priceInr: 13200,
    discountPriceInr: 11290,
    description:
      'Demo Catalog Piece: Festive Jodhpuri three-piece sharara suit featuring a short zardozi-accented raw silk kurti, wide tiered sharara, and scalloped gota patti dupatta designed for effortless movement during sangeet nights.',
    fabric: 'Raw Silk',
    embroidery: 'Gota Patti',
    occasion: 'Wedding',
    careInstructions: 'Specialist dry clean only. Store folded inside breathable cotton cover.',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    isTrending: true,
    colors: [
      { name: 'Sindoor Red', hex: '#9B1B30' },
      { name: 'Champagne Gold', hex: '#C5A253' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    baseStock: 6,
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
    bestOccasions: 'Lohri, Baisakhi, Sangeet, Daytime Weddings',
    dupattaPairing: 'Phulkari-embroidered or tasseled brocade odhani',
    categorySlug: 'salwar-suit-sets',
  },
  {
    name: 'Palazzo Suit Set',
    cutAndDrape:
      'Breathable long kurta balanced with wide-leg flared palazzo trousers for relaxed sophistication during warm Indian summers.',
    signatureFabrics: 'Mulmul Cotton, Georgette, Linen-Cotton',
    bestOccasions: 'Daily & Office, Brunch, Haldi, Summer Festivities',
    dupattaPairing: 'Scalloped chikankari or contrast malmal dupatta',
    categorySlug: 'salwar-suit-sets',
  },
  {
    name: 'Churidar Kameez',
    cutAndDrape:
      'Elongated sculpted kameez teamed with bias-cut gathered trousers forming neat ankle pleats (churis) for regal poise.',
    signatureFabrics: 'Silk Velvet, Maheshwari Silk, Crepe',
    bestOccasions: 'Evening Receptions, Engagement, Office Classic',
    dupattaPairing: 'Sheer tissue or velvet-edged heirloom shawl',
    categorySlug: 'salwar-kameez',
  },
  {
    name: 'Kalidar Anarkali Suit',
    cutAndDrape:
      'Multi-panel bodice (16–24 kalis) fitted at the waist and flaring dramatically toward the ankle for ceremonial grandeur.',
    signatureFabrics: 'Banarasi Silk, Organza, Raw Silk',
    bestOccasions: 'Weddings, Diwali, Reception, Milestone Celebrations',
    dupattaPairing: 'Zari-bordered net or antique tissue veil',
    categorySlug: 'anarkali-suits',
  },
  {
    name: 'Sharara & Gharara Suit',
    cutAndDrape:
      'Short peplum or straight kurti paired with tiered wide-flared trousers that mimic a lehenga skirt while staying lightweight.',
    signatureFabrics: 'Raw Silk, Georgette, Chanderi Silk',
    bestOccasions: 'Mehendi, Haldi, Sangeet, Festive Parties',
    dupattaPairing: 'Mirror-work or gota-patti scalloped organza drape',
    categorySlug: 'wedding-bridal-collection',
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
    textureAndWeight: 'Rich woven zari florals and architectural drape suited for heirloom suits.',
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
    textureAndWeight: 'Ultra-soft, breathable weave ideal for humid summers and office wear.',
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
    textureAndWeight: 'Crisp, translucent volume ideal for layered Anarkalis and dupattas.',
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
    textureAndWeight: 'Three-dimensional coiled gold hand-embroidery prized for bridal suits.',
    careNote: 'Store flat in acid-free box; specialist dry clean only.',
  },
  {
    name: 'Gota Patti',
    origin: 'Jaipur & Jodhpur, Rajasthan',
    textureAndWeight: 'Appliquéd metallic ribbons sewn in floral and paisley wedding motifs.',
    careNote: 'Dry clean gently and steam only from the reverse side.',
  },
  {
    name: 'Chikankari',
    origin: 'Lucknow, Uttar Pradesh',
    textureAndWeight: 'Delicate hand-stitched shadow work and floral resham motifs on cotton/organza.',
    careNote: 'Gentle cold hand wash inside-out for cotton pieces.',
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
    occasion: 'Haldi Ceremony',
    filterOccasion: 'Wedding',
    recommendedSuit: 'Gota Patti Sharara or Palazzo Suit',
    preferredFabrics: 'Chanderi Silk, Cotton Silk',
    craftWeight: 'Light metallic gota accents',
    typicalRange: '₹4,590 – ₹6,490',
  },
  {
    occasion: 'Mehendi Celebration',
    filterOccasion: 'Wedding',
    recommendedSuit: 'Peplum Sharara or Patiala Suit',
    preferredFabrics: 'Raw Silk, Georgette',
    craftWeight: 'Mirror work & tassel borders',
    typicalRange: '₹5,790 – ₹8,490',
  },
  {
    occasion: 'Sangeet & Cocktail',
    filterOccasion: 'Party & Evening',
    recommendedSuit: 'Tiered Sharara or Indo-Western Gown',
    preferredFabrics: 'Raw Silk, Silk Crepe, Georgette',
    craftWeight: 'Zardozi & scalloped gota work',
    typicalRange: '₹9,490 – ₹13,490',
  },
  {
    occasion: 'Wedding & Bridal Trousseau',
    filterOccasion: 'Wedding',
    recommendedSuit: 'Bridal Velvet Suit or 24-Kali Anarkali',
    preferredFabrics: 'Silk Velvet, Banarasi Brocade',
    craftWeight: 'Heavy dabka, zardozi & double dupatta',
    typicalRange: '₹12,490 – ₹21,500',
  },
  {
    occasion: 'Festive & Family Gatherings',
    filterOccasion: 'Festive',
    recommendedSuit: 'Straight-Cut Silk, Brocade Punjabi or Anarkali',
    preferredFabrics: 'Chanderi, Banarasi, Organza',
    craftWeight: 'Medium zari, phulkari or resham work',
    typicalRange: '₹4,590 – ₹8,290',
  },
  {
    occasion: 'Office & Daily Ethnic Wear',
    filterOccasion: 'Daily & Office',
    recommendedSuit: 'Handloom Straight Kurta, Churidar or Mulmul Set',
    preferredFabrics: 'Mulmul Cotton, Handloom Cotton, Maheshwari',
    craftWeight: 'Minimal piping & shadow chikankari',
    typicalRange: '₹2,990 – ₹4,390',
  },
];
