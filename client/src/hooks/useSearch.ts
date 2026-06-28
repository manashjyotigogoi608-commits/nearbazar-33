import { useState, useEffect, useCallback } from 'react';
import { useLocationStore } from '../store/locationStore';
import { useDebounce } from './useDebounce';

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
  distance_km: number;
  distance_display: string;
  is_open_now: boolean;
  smart_score: number;
  image_url: string;
  shelf_photo_url: string;
}

export interface SearchFilters {
  category?: string;
  openNow?: boolean;
  sort: 'smart' | 'price_asc' | 'distance_asc' | 'rating';
  radius: number;
  emergency: boolean;
}

export function useSearch() {
  const { coords } = useLocationStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({
    sort: 'smart', radius: 10, emergency: false
  });

  const debouncedQuery = useDebounce(query, 500);

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || !coords) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        q: searchQuery,
        lat: coords.lat.toString(),
        lng: coords.lng.toString(),
        radius: filters.radius.toString(),
        sort: filters.sort,
        emergency: filters.emergency.toString()
      });

      if (filters.category) params.append('category', filters.category);
      if (filters.openNow) params.append('openNow', 'true');

      const response = await fetch(`/api/search?${params}`);
      if (!response.ok) throw new Error('Search failed');

      const data = await response.json();
      setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [coords, filters]);

  useEffect(() => {
    if (debouncedQuery) performSearch(debouncedQuery);
    else setResults([]);
  }, [debouncedQuery, performSearch]);

  return { query, setQuery, results, loading, error, filters, setFilters, performSearch, clearResults: () => setResults([]) };
}
