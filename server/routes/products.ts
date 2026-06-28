import express from 'express';
import { query } from '../config/database';
import { verifyToken, requireRole } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { search = '', limit = 30 } = req.query;
    const result = await query(`
      SELECT p.id, p.name, p.slug, p.brand, p.unit,
             pc.name as category_name, pc.slug as category_slug
      FROM products p
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      WHERE (p.name ILIKE $1 OR p.brand ILIKE $1)
      ORDER BY p.name ASC
      LIMIT $2
    `, [`%${search}%`, Number(limit)]);
    res.json(result.rows);
  } catch (error) {
    console.error('Products list error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const { lat, lng } = req.query;

    const productResult = await query(`
      SELECT p.id, p.name, p.name_assamese, p.slug, p.description,
             p.brand, p.unit, p.barcode,
             pc.name as category_name,
             COALESCE(
               json_agg(DISTINCT jsonb_build_object(
                 'id', pi.id, 'image_url', pi.image_url, 'is_primary', pi.is_primary
               )) FILTER (WHERE pi.id IS NOT NULL),
               '[]'::json
             ) as images
      FROM products p
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN product_images pi ON p.id = pi.product_id
      WHERE p.slug = $1
      GROUP BY p.id, pc.name
    `, [slug]);

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = productResult.rows[0];

    const hasLocation = lat && lng;
    const distanceExpr = hasLocation
      ? `(6371 * acos(LEAST(1.0, cos(radians($2)) * cos(radians(s.latitude)) * cos(radians(s.longitude) - radians($3)) + sin(radians($2)) * sin(radians(s.latitude))))) AS distance_km`
      : `NULL::NUMERIC AS distance_km`;

    const shopsParams: any[] = [product.id];
    if (hasLocation) {
      shopsParams.push(parseFloat(lat as string), parseFloat(lng as string));
    }

    const shopsResult = await query(`
      SELECT
        i.id as inventory_id,
        i.price,
        i.stock_status,
        i.stock_quantity,
        i.last_updated_at,
        s.id as shop_id,
        s.name as shop_name,
        s.slug as shop_slug,
        s.phone as shop_phone,
        s.whatsapp as shop_whatsapp,
        s.address as shop_address,
        s.rating as shop_rating,
        s.review_count as shop_review_count,
        s.verification_tier,
        s.logo_url,
        s.latitude,
        s.longitude,
        s.opening_time,
        s.closing_time,
        CASE WHEN NOW()::TIME BETWEEN s.opening_time AND s.closing_time THEN true ELSE false END as is_open_now,
        ${distanceExpr}
      FROM inventory i
      JOIN shops s ON i.shop_id = s.id
      WHERE i.product_id = $1
        AND i.is_active = true
        AND s.is_approved = true
        AND s.is_active = true
      ORDER BY i.price ASC
    `, shopsParams);

    res.json({ ...product, shops: shopsResult.rows });
  } catch (error) {
    console.error('Product fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

router.post('/', verifyToken, requireRole(['retailer', 'admin']), async (req, res) => {
  try {
    const { name, name_assamese, description, category_id, brand, unit, barcode } = req.body;
    if (!name) return res.status(400).json({ error: 'Product name is required' });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const result = await query(`
      INSERT INTO products (name, name_assamese, slug, description, category_id, brand, unit, barcode)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [name, name_assamese, slug, description, category_id, brand, unit, barcode]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Product creation error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

export default router;
