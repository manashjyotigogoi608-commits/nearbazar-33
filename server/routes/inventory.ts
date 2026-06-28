import express from 'express';
import { query } from '../config/database';
import { verifyToken, requireRole } from '../middleware/auth';

const router = express.Router();

router.post('/', verifyToken, requireRole(['retailer', 'admin']), async (req, res) => {
  try {
    const { product_id, price, stock_status, stock_quantity, shop_id } = req.body;

    const shopCheck = await query(
      'SELECT id FROM shops WHERE id = $1 AND user_id = $2',
      [shop_id, req.user!.id]
    );

    if (shopCheck.rows.length === 0) {
      return res.status(403).json({ error: 'You do not own this shop' });
    }

    const result = await query(`
      INSERT INTO inventory (shop_id, product_id, price, stock_status, stock_quantity)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (shop_id, product_id) 
      DO UPDATE SET 
        price = EXCLUDED.price,
        stock_status = EXCLUDED.stock_status,
        stock_quantity = EXCLUDED.stock_quantity,
        last_updated_at = NOW()
      RETURNING *
    `, [shop_id, product_id, price, stock_status, stock_quantity]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Inventory update error:', error);
    res.status(500).json({ error: 'Failed to update inventory' });
  }
});

router.get('/shop/:shopId', async (req, res) => {
  try {
    const { shopId } = req.params;

    const result = await query(`
      SELECT 
        i.*,
        p.name as product_name,
        p.slug as product_slug,
        p.brand,
        p.unit,
        pi.image_url
      FROM inventory i
      JOIN products p ON i.product_id = p.id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = true
      WHERE i.shop_id = $1 AND i.is_active = true
      ORDER BY i.last_updated_at DESC
    `, [shopId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Inventory fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

export default router;
