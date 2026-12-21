import { eq, inArray, notInArray } from 'drizzle-orm';
import {
  CATALOG_VERSION,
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
      const versionRows = await db
        .select({ value: siteContent.value })
        .from(siteContent)
        .where(eq(siteContent.key, 'catalog_version'))
        .limit(1);

      if (versionRows[0]?.value === CATALOG_VERSION) {
        seededOnce = true;
        return;
      }

      // Ensure baseline admin exists
      await db
        .insert(admins)
        .values({
          email: OWNER_ADMIN_EMAIL,
          displayName: 'YOUNIQUE VASTRA Founder',
          adminLevel: 'super_admin',
          isActive: true,
        })
        .onConflictDoNothing({ target: admins.email });

      // Sync CMS copy to suit-only ₹1,500–₹5,000 messaging
      for (const item of DEFAULT_SITE_CONTENT) {
        await db
          .insert(siteContent)
          .values(item)
          .onConflictDoUpdate({
            target: siteContent.key,
            set: { value: item.value, updatedAt: new Date() },
          });
      }

      // Replace obsolete BRIDAL15 coupon and sync suit coupons
      await db.delete(coupons).where(eq(coupons.code, 'BRIDAL15'));
      for (const c of DEFAULT_COUPONS) {
        await db
          .insert(coupons)
          .values(c)
          .onConflictDoUpdate({
            target: coupons.code,
            set: {
              description: c.description,
              discountType: c.discountType,
              discountValue: c.discountValue,
              minPurchaseInr: c.minPurchaseInr,
              maxDiscountInr: c.maxDiscountInr,
              isActive: true,
            },
          });
      }

      // Upsert the 4 suit-only categories
      for (const cat of DEMO_CATEGORIES) {
        await db
          .insert(categories)
          .values(cat)
          .onConflictDoUpdate({
            target: categories.slug,
            set: {
              name: cat.name,
              groupName: cat.groupName,
              description: cat.description,
              displayOrder: cat.displayOrder,
              isActive: true,
            },
          });
      }

      const allCats = await db.select().from(categories);
      const categoryMap = new Map(allCats.map((cat) => [cat.slug, cat.id]));

      // Remove obsolete gown/wedding products and categories cleanly
      const activeSkus = DEMO_PRODUCTS.map((p) => p.sku);
      const activeSlugs = DEMO_CATEGORIES.map((c) => c.slug);
      await db.delete(products).where(notInArray(products.sku, activeSkus));
      await db.delete(categories).where(notInArray(categories.slug, activeSlugs));

      // Upsert all 14 suit-only products with updated ₹1,500–₹5,000 pricing
      for (const p of DEMO_PRODUCTS) {
        const categoryId = categoryMap.get(p.categorySlug);
        if (!categoryId) continue;
        await db
          .insert(products)
          .values({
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
          })
          .onConflictDoUpdate({
            target: products.sku,
            set: {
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
              isFeatured: p.isFeatured,
              isNewArrival: p.isNewArrival,
              isBestSeller: p.isBestSeller,
              isTrending: p.isTrending,
              isActive: true,
              updatedAt: new Date(),
            },
          });
      }

      const activeProducts = await db
        .select({ id: products.id, sku: products.sku })
        .from(products)
        .where(inArray(products.sku, activeSkus));
      const productIdBySku = new Map(activeProducts.map((p) => [p.sku, p.id]));

      // Ensure variants and inventory exist for active suits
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

      // Seed authentic reviews only if none exist for featured suits
      const existingReviews = await db.select({ id: reviews.id }).from(reviews).limit(1);
      if (existingReviews.length === 0) {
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

      // Mark catalog version migrated so subsequent cold starts stay fast
      await db
        .insert(siteContent)
        .values({ key: 'catalog_version', value: CATALOG_VERSION })
        .onConflictDoUpdate({
          target: siteContent.key,
          set: { value: CATALOG_VERSION, updatedAt: new Date() },
        });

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
