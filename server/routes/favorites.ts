import express from 'express';
import { query } from '../config/database';
import { verifyToken } from '../middleware/auth';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        f.*,
        p.name as product_name,
        p.slug as product_slug,
        s.name as shop_name,
        s.slug as shop_slug,
        i.price,
        pi.image_url
      FROM favorites f
      JOIN products p ON f.product_id = p.id
      JOIN shops s ON f.shop_id = s.id
      JOIN inventory i ON i.product_id = p.id AND i.shop_id = s.id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = true
      WHERE f.user_id = $1
      ORDER BY f.created_at DESC
    `, [req.user!.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Favorites fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { product_id, shop_id } = req.body;

    const result = await query(
      `INSERT INTO favorites (user_id, product_id, shop_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id, shop_id) DO NOTHING
       RETURNING *`,
      [req.user!.id, product_id, shop_id]
    );

    if (result.rows.length === 0) return res.status(409).json({ error: 'Already in favorites' });
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'Failed to add favorite' });
  }
});

router.delete('/', verifyToken, async (req, res) => {
  try {
    const { product_id, shop_id } = req.query;

    const result = await query(
      'DELETE FROM favorites WHERE user_id = $1 AND product_id = $2 AND shop_id = $3 RETURNING *',
      [req.user!.id, product_id, shop_id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Favorite not found' });
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

export default router;
