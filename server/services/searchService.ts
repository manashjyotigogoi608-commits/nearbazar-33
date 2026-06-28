import { query } from '../config/database';

export interface SearchResult {
  inventory_id: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  price: number;
  stock_status: string;
  freshness_status: 'fresh' | 'recent' | 'stale';
  shop_id: string;
  shop_name: string;
  shop_slug: string;
  shop_phone: string;
  shop_whatsapp: string;
  shop_rating: number;
  shop_review_count: number;
  shop_verification_tier: string;
  shop_logo_url: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  distance_display: string;
  is_open_now: boolean;
  smart_score: number;
  image_url: string;
  shelf_photo_url: string;
}

function calculateSmartScore(
  rating: number, price: number, distance: number,
  maxPrice: number, maxDistance: number,
  isOpenNow: boolean, verificationTier: string, freshnessStatus: string
): number {
  const ratingScore = (rating / 5) * 25;
  const priceScore = maxPrice > 0 ? ((maxPrice - price) / maxPrice) * 25 : 0;
  const distanceScore = maxDistance > 0 ? ((maxDistance - distance) / maxDistance) * 20 : 0;
  const openBonus = isOpenNow ? 15 : 0;
  const verificationBonus = verificationTier === 'trusted' ? 10 : verificationTier === 'verified' ? 5 : 0;
  const freshnessBonus = freshnessStatus === 'fresh' ? 5 : freshnessStatus === 'recent' ? 2 : 0;
  return ratingScore + priceScore + distanceScore + openBonus + verificationBonus + freshnessBonus;
}

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m away`;
  if (km < 10) return `${km.toFixed(1)} km away`;
  return `${Math.round(km)} km away`;
}

export async function searchProducts(
  queryText: string, userLat: number, userLng: number,
  radiusKm: number = 10, category?: string, openNow?: boolean,
  sort: string = 'smart', emergency: boolean = false
): Promise<SearchResult[]> {
  let sql = `
    SELECT 
      i.id as inventory_id,
      p.id as product_id,
      p.name as product_name,
      p.slug as product_slug,
      i.price,
      i.stock_status,
      i.shelf_photo_url,
      CASE 
        WHEN i.last_updated_at > NOW() - INTERVAL '1 day' THEN 'fresh'
        WHEN i.last_updated_at > NOW() - INTERVAL '7 days' THEN 'recent'
        ELSE 'stale'
      END as freshness_status,
      s.id as shop_id,
      s.name as shop_name,
      s.slug as shop_slug,
      s.phone as shop_phone,
      s.whatsapp as shop_whatsapp,
      s.rating as shop_rating,
      s.review_count as shop_review_count,
      s.verification_tier as shop_verification_tier,
      s.logo_url as shop_logo_url,
      s.latitude,
      s.longitude,
      s.opening_time,
      s.closing_time,
      pi.image_url,
      (
        6371 * acos(
          LEAST(1, cos(radians($1)) 
          * cos(radians(s.latitude)) 
          * cos(radians(s.longitude) - radians($2)) 
          + sin(radians($1)) 
          * sin(radians(s.latitude)))
        )
      ) AS distance_km,
      CASE
        WHEN NOW()::TIME BETWEEN s.opening_time AND s.closing_time THEN true
        ELSE false
      END as is_open_now
    FROM inventory i
    JOIN shops s ON i.shop_id = s.id
    JOIN products p ON i.product_id = p.id
    LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = true
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    WHERE 
      (p.name ILIKE $3 OR p.name_assamese ILIKE $3 OR p.brand ILIKE $3)
      AND i.is_active = true
      AND i.stock_status != 'out_of_stock'
      AND s.is_approved = true
      AND s.is_active = true
  `;

  const params: any[] = [userLat, userLng, `%${queryText}%`];

  if (category) {
    sql += ` AND pc.slug = $${params.length + 1}`;
    params.push(category);
  }

  if (openNow === true) {
    sql += ` AND NOW()::TIME BETWEEN s.opening_time AND s.closing_time`;
  }

  sql = `SELECT * FROM (${sql}) sub WHERE distance_km < $${params.length + 1}`;
  params.push(emergency ? 1 : radiusKm);

  sql += ` ORDER BY distance_km ASC LIMIT 50`;

  const result = await query(sql, params);
  const rows = result.rows;

  if (rows.length === 0) return [];

  const maxPrice = Math.max(...rows.map((r: any) => parseFloat(r.price)));
  const maxDistance = Math.max(...rows.map((r: any) => parseFloat(r.distance_km)));

  const scored: SearchResult[] = rows.map((row: any) => ({
    ...row,
    distance_display: formatDistance(parseFloat(row.distance_km)),
    smart_score: calculateSmartScore(
      parseFloat(row.shop_rating) || 0,
      parseFloat(row.price),
      parseFloat(row.distance_km),
      maxPrice, maxDistance,
      row.is_open_now, row.shop_verification_tier, row.freshness_status
    )
  }));

  switch (sort) {
    case 'smart': return scored.sort((a, b) => b.smart_score - a.smart_score);
    case 'price_asc': return scored.sort((a, b) => a.price - b.price);
    case 'price_desc': return scored.sort((a, b) => b.price - a.price);
    case 'distance_asc': return scored.sort((a, b) => a.distance_km - b.distance_km);
    case 'rating': return scored.sort((a, b) => b.shop_rating - a.shop_rating);
    default: return scored.sort((a, b) => b.smart_score - a.smart_score);
  }
}
