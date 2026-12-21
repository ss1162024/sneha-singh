import { count } from 'drizzle-orm';
import {
  DEFAULT_COUPONS,
  DEFAULT_SITE_CONTENT,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  OWNER_ADMIN_EMAIL,
} from '../data/catalogData.ts';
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

export async function ensureDatabaseSeeded(): Promise<void> {
  if (seededOnce) return;
  if (seedingPromise) return seedingPromise;

  seedingPromise = (async () => {
    try {
      const [existingCategories, existingProducts] = await Promise.all([
        db.select({ value: count() }).from(categories),
        db.select({ value: count() }).from(products),
      ]);

      if (
        (existingCategories[0]?.value ?? 0) >= DEMO_CATEGORIES.length &&
        (existingProducts[0]?.value ?? 0) >= DEMO_PRODUCTS.length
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
          .values(DEFAULT_SITE_CONTENT)
          .onConflictDoNothing({ target: siteContent.key }),
        db
          .insert(coupons)
          .values(DEFAULT_COUPONS)
          .onConflictDoNothing({ target: coupons.code }),
      ]);

      // Batch-insert categories
      await db
        .insert(categories)
        .values(DEMO_CATEGORIES)
        .onConflictDoNothing({ target: categories.slug });

      const allCats = await db.select().from(categories);
      const categoryMap = new Map(allCats.map((cat) => [cat.slug, cat.id]));

      // Batch-insert products (idempotent via unique SKU conflict target)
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
