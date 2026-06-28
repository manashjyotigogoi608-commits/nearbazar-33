import express from 'express';
import { query } from '../config/database';
import { verifyToken } from '../middleware/auth';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        ci.*,
        p.name as product_name,
        p.slug as product_slug,
        i.price,
        i.stock_status,
        s.name as shop_name,
        s.slug as shop_slug,
        pi.image_url
      FROM cart_items ci
      JOIN inventory i ON ci.inventory_id = i.id
      JOIN products p ON ci.product_id = p.id
      JOIN shops s ON ci.shop_id = s.id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = true
      WHERE ci.user_id = $1
      ORDER BY ci.added_at DESC
    `, [req.user!.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Cart fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { inventory_id, shop_id, product_id, quantity = 1 } = req.body;

    const result = await query(`
      INSERT INTO cart_items (user_id, inventory_id, shop_id, product_id, quantity)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [req.user!.id, inventory_id, shop_id, product_id, quantity]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
});

router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (quantity <= 0) {
      await query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [id, req.user!.id]);
      return res.json({ message: 'Item removed' });
    }

    const result = await query(
      'UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [quantity, id, req.user!.id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Cart item not found' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Cart update error:', error);
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, req.user!.id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Cart item not found' });
    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Cart remove error:', error);
    res.status(500).json({ error: 'Failed to remove from cart' });
  }
});

export default router;
