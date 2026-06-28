import express from 'express';
import { searchProducts } from '../services/searchService';
import { query } from '../config/database';
import { searchLimiter } from '../middleware/rateLimiter';

const router = express.Router();

router.get('/', searchLimiter, async (req, res) => {
  try {
    const { q, lat, lng, radius = 10, category, openNow, sort = 'smart', emergency = false } = req.query;

    if (!q || !lat || !lng) {
      return res.status(400).json({ error: 'Missing required parameters: q, lat, lng' });
    }

    const userLat = parseFloat(lat as string);
    const userLng = parseFloat(lng as string);
    const radiusKm = parseFloat(radius as string);
    const isEmergency = emergency === 'true';

    const results = await searchProducts(
      q as string, userLat, userLng, radiusKm,
      category as string, openNow === 'true', sort as string, isEmergency
    );

    try {
      await query(
        `INSERT INTO search_logs (query, city, user_lat, user_lng, result_count, is_emergency)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [q, 'Gohpur', userLat, userLng, results.length, isEmergency]
      );
    } catch (_) {}

    res.json({ results, total: results.length, query: q, location: { lat: userLat, lng: userLng }, radius: radiusKm, sort, emergency: isEmergency });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

export default router;
