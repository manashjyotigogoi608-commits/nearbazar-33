import express from 'express';
import { query } from '../config/database';
import { verifyToken } from '../middleware/auth';

const router = express.Router();

router.get('/shop/:shopId', async (req, res) => {
  try {
    const { shopId } = req.params;

    const result = await query(`
      SELECT r.*, u.name as reviewer_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.shop_id = $1 AND r.is_approved = true
      ORDER BY r.created_at DESC
      LIMIT 20
    `, [shopId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Reviews fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { shop_id, rating, comment } = req.body;

    const result = await query(
      `INSERT INTO reviews (shop_id, user_id, reviewer_phone, rating, comment, is_approved)
       VALUES ($1, $2, $3, $4, $5, false)
       RETURNING *`,
      [shop_id, req.user!.id, req.user!.phone, rating, comment]
    );

    const avgRating = await query(
      `SELECT AVG(rating) as avg_rating, COUNT(*) as review_count
       FROM reviews WHERE shop_id = $1 AND is_approved = true`,
      [shop_id]
    );

    await query(
      `UPDATE shops SET rating = $1, review_count = $2 WHERE id = $3`,
      [avgRating.rows[0].avg_rating || 0, avgRating.rows[0].review_count || 0, shop_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ error: 'Failed to add review' });
  }
});

export default router;
