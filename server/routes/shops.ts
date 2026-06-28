import express from 'express';
import { query } from '../config/database';
import { verifyToken, requireRole } from '../middleware/auth';

const router = express.Router();

router.get('/mine', verifyToken, async (req, res) => {
  try {
    const result = await query(
      `SELECT s.*, sc.name as category_name
       FROM shops s
       LEFT JOIN shop_categories sc ON s.category_id = sc.id
       WHERE s.user_id = $1
       ORDER BY s.created_at DESC
       LIMIT 1`,
      [req.user!.id]
    );
    res.json(result.rows[0] || null);
  } catch (error) {
    console.error('My shop fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch shop' });
  }
});

router.get('/categories', async (_req, res) => {
  try {
    const result = await query('SELECT * FROM shop_categories ORDER BY sort_order, name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await query(`
      SELECT s.*, sc.name as category_name,
        (
          SELECT json_agg(json_build_object(
            'id', p.id, 'name', p.name, 'slug', p.slug,
            'price', i.price, 'stock_status', i.stock_status
          ))
          FROM inventory i
          JOIN products p ON i.product_id = p.id
          WHERE i.shop_id = s.id AND i.is_active = true
          LIMIT 10
        ) as products
      FROM shops s
      LEFT JOIN shop_categories sc ON s.category_id = sc.id
      WHERE s.slug = $1 AND s.is_approved = true
    `, [slug]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Shop not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Shop fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch shop' });
  }
});

router.post('/register', verifyToken, requireRole(['retailer']), async (req, res) => {
  try {
    const {
      name, description, category_id, address, city = 'Gohpur', district = 'Biswanath',
      state = 'Assam', pincode, phone, whatsapp, email, latitude, longitude,
      opening_time = '09:00', closing_time = '21:00', working_days = 'Mon,Tue,Wed,Thu,Fri,Sat',
      owner_name, shop_since_year
    } = req.body;

    if (!name || !address || !phone || !latitude || !longitude) {
      return res.status(400).json({ error: 'Name, address, phone, and location are required' });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const userId = req.user!.id;

    const result = await query(`
      INSERT INTO shops (
        user_id, name, slug, description, category_id, address, city, district,
        state, pincode, phone, whatsapp, email, latitude, longitude,
        opening_time, closing_time, working_days, owner_name, shop_since_year
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
      RETURNING *
    `, [userId, name, slug, description, category_id, address, city, district,
        state, pincode, phone, whatsapp, email, latitude, longitude,
        opening_time, closing_time, working_days, owner_name, shop_since_year]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Shop registration error:', error);
    res.status(500).json({ error: 'Failed to register shop' });
  }
});

export default router;
