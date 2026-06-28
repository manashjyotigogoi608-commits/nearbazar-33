import express from 'express';
import axios from 'axios';
import { config } from 'dotenv';

config();

const router = express.Router();

const defaultLocation = {
  area_name: 'Gohpur',
  city: 'Gohpur',
  district: 'Biswanath',
  state: 'Assam'
};

router.get('/reverse', async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) return res.status(400).json({ error: 'Missing lat/lng parameters' });

    if (!process.env.GOOGLE_MAPS_API_KEY) {
      return res.json({ ...defaultLocation, lat, lng });
    }

    const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
      params: { latlng: `${lat},${lng}`, key: process.env.GOOGLE_MAPS_API_KEY, language: 'en' }
    });

    const data = response.data;
    if (data.status !== 'OK') return res.json({ ...defaultLocation, lat, lng });

    let areaName = 'Gohpur', city = 'Gohpur', district = 'Biswanath', state = 'Assam';
    const result = data.results[0];

    for (const component of result.address_components) {
      const types = component.types;
      if (types.includes('neighborhood') || types.includes('sublocality')) areaName = component.long_name;
      if (types.includes('locality')) city = component.long_name;
      if (types.includes('administrative_area_level_2')) district = component.long_name;
      if (types.includes('administrative_area_level_1')) state = component.long_name;
    }

    res.json({ area_name: areaName, city, district, state, full_address: result.formatted_address, lat, lng });
  } catch (error) {
    console.error('Geocoding error:', error);
    res.json({ ...defaultLocation });
  }
});

export default router;
