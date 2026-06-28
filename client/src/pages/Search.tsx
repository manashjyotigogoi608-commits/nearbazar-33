import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { MapPin, Phone, MessageCircle, ShoppingCart, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { useLocationStore } from '../store/locationStore';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const GOHPUR_LAT = 26.8882;
const GOHPUR_LNG = 93.6072;

const CATEGORY_EMOJI: Record<string, string> = {
  'pain-relief': '💊', 'antibiotics': '💊', 'antacids': '💊', 'antihistamines': '💊',
  'vitamins': '🧴', 'grains': '🌾', 'oils': '🛢️', 'pulses': '🫘',
  'spices': '🌶️', 'snacks': '🍜', 'tools': '🔧', 'electronics': '📱',
  'lighting': '💡', 'fertilizers': '🌿', 'agro-inputs': '🌾', 'mobile-accessories': '📱',
};

function getEmoji(categorySlug?: string): string {
  return categorySlug ? (CATEGORY_EMOJI[categorySlug] || '🛍️') : '🛍️';
}

type SortType = 'smart' | 'distance_asc' | 'price_asc' | 'rating';

const SORT_OPTIONS: { key: SortType; label: string }[] = [
  { key: 'smart', label: '🥇 SmartSort' },
  { key: 'distance_asc', label: '📍 Nearest' },
  { key: 'price_asc', label: '💰 Lowest Price' },
  { key: 'rating', label: '⭐ Top Rated' },
];

export default function Search() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlQuery = searchParams.get('q') || '';
  const isEmergency = searchParams.get('emergency') === 'true';

  const { coords } = useLocationStore();
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<SortType>('smart');
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const lat = coords?.lat ?? GOHPUR_LAT;
  const lng = coords?.lng ?? GOHPUR_LNG;

  const doSearch = useCallback(async (q: string, s: SortType, openNow: boolean) => {
    if (!q.trim()) { setResults([]); return; }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        q, lat: lat.toString(), lng: lng.toString(),
        sort: s, radius: '15', emergency: isEmergency.toString(),
      });
      if (openNow) params.append('openNow', 'true');

      const res = await fetch(`/api/search?${params}`, { signal: controller.signal });
      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();
      setResults(data.results || []);
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError('Search failed. Please try again.');
        setResults([]);
      }
    } finally {
      setLoading(false);
    }
  }, [lat, lng, isEmergency]);

  useEffect(() => {
    doSearch(urlQuery, sort, openNowOnly);
  }, [urlQuery, sort, openNowOnly, doSearch]);

  const handleAddToCart = (result: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) { navigate('/auth'); return; }
    addItem({
      id: result.inventory_id,
      product_id: result.product_id,
      product_name: result.product_name,
      shop_id: result.shop_id,
      shop_name: result.shop_name,
      price: parseFloat(result.price),
      quantity: 1,
      stock_status: result.stock_status,
      emoji: getEmoji(result.category_slug),
    });
    toast.success(`Added to cart from ${result.shop_name}`);
  };

  const handleCall = (phone: string, e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`tel:${phone}`);
  };

  const handleWhatsApp = (phone: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const msg = encodeURIComponent(`Namaste! I saw your shop on NearShop. Is ${urlQuery} available?`);
    window.open(`https://wa.me/${phone?.replace(/\D/g, '')}?text=${msg}`);
  };

  const verificationIcon = (tier: string) => {
    if (tier === 'trusted') return '✅';
    if (tier === 'verified') return '✓';
    return '';
  };

  if (!urlQuery && !isEmergency) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <span className="text-5xl mb-4">🔍</span>
        <h2 className="text-lg font-bold text-gray-800">Search for anything</h2>
        <p className="text-sm text-gray-500 mt-1">Type a product name, medicine, or category above</p>
        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          {['Paracetamol', 'Rice', 'Dal', 'Fertilizer', 'LED Bulb'].map(q => (
            <button
              key={q}
              onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
              className="px-4 py-2 bg-orange-50 text-[#E8730A] rounded-full text-sm font-medium border border-orange-200"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Sort + Filter bar */}
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-2">
          <SlidersHorizontal size={16} className="text-gray-400" />
          <span className="text-xs text-gray-500">
            {loading ? 'Searching…' : `${results.length} result${results.length !== 1 ? 's' : ''}${urlQuery ? ` for "${urlQuery}"` : ''}`}
          </span>
          <button
            onClick={() => setOpenNowOnly(!openNowOnly)}
            className={`ml-auto text-xs px-3 py-1 rounded-full border font-medium transition-colors ${
              openNowOnly ? 'bg-green-600 text-white border-green-600' : 'text-gray-600 border-gray-300'
            }`}
          >
            🟢 Open Now
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.key}
              onClick={() => setSort(opt.key)}
              className={`text-xs font-medium px-4 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                sort === opt.key
                  ? 'bg-[#1B5E20] text-white'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-14 h-14 bg-gray-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                </div>
                <div className="w-16 space-y-2">
                  <div className="h-5 bg-gray-200 rounded" />
                  <div className="h-3 bg-gray-100 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-red-500 shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && results.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
          <span className="text-5xl mb-3">😔</span>
          <h3 className="text-lg font-bold text-gray-800">Not found in Gohpur</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-xs">
            No shops in your area stock "{urlQuery}" right now. Try a different search or call shops directly.
          </p>
        </div>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <div className="space-y-3">
          {results.map((result, index) => {
            const emoji = getEmoji(result.category_slug);
            const isInStock = result.stock_status !== 'out_of_stock';
            const distText = result.distance_km != null
              ? (result.distance_km < 1
                ? `${Math.round(result.distance_km * 1000)}m`
                : `${Number(result.distance_km).toFixed(1)}km`)
              : '';

            return (
              <div
                key={result.inventory_id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
                onClick={() => navigate(`/product/${result.product_slug}`)}
              >
                {index === 0 && sort === 'smart' && (
                  <div className="bg-[#1B5E20] px-4 py-1">
                    <span className="text-white text-xs font-bold">🥇 BEST MATCH · SmartSort #1</span>
                  </div>
                )}
                {result.is_open_now === false && (
                  <div className="bg-gray-100 px-4 py-0.5">
                    <span className="text-gray-500 text-xs">🔴 Shop currently closed</span>
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center flex-shrink-0 border border-gray-100">
                      <span className="text-3xl">{emoji}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 leading-tight">{result.product_name}</h3>
                      <p className="text-sm text-gray-600 mt-0.5">
                        {result.shop_name} {verificationIcon(result.shop_verification_tier)}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 mt-1">
                        {result.shop_rating > 0 && <span>⭐ {Number(result.shop_rating).toFixed(1)}</span>}
                        {distText && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-0.5">
                              <MapPin size={10} /> {distText}
                            </span>
                          </>
                        )}
                        <span>·</span>
                        <span className={result.is_open_now ? 'text-green-600' : 'text-red-500'}>
                          {result.is_open_now ? 'Open' : 'Closed'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-bold text-[#E8730A] text-lg">₹{result.price}</div>
                      <span className={`text-xs font-medium ${isInStock ? 'text-green-600' : 'text-red-500'}`}>
                        {isInStock ? '✅ In Stock' : '❌ Out of Stock'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 mt-3 pt-3 border-t border-gray-100">
                    <button
                      onClick={(e) => handleCall(result.shop_phone, e)}
                      className="col-span-1 flex flex-col items-center justify-center gap-0.5 bg-orange-50 text-[#E8730A] text-xs font-medium py-2 rounded-lg border border-orange-200"
                    >
                      <Phone size={15} /> Call
                    </button>
                    <button
                      onClick={(e) => handleWhatsApp(result.shop_whatsapp || result.shop_phone, e)}
                      className="col-span-1 flex flex-col items-center justify-center gap-0.5 bg-green-50 text-[#25D366] text-xs font-medium py-2 rounded-lg border border-green-200"
                    >
                      <MessageCircle size={15} /> Chat
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`https://www.google.com/maps/dir/?api=1&destination=${result.latitude},${result.longitude}`);
                      }}
                      className="col-span-1 flex flex-col items-center justify-center gap-0.5 bg-blue-50 text-[#1565C0] text-xs font-medium py-2 rounded-lg border border-blue-200"
                    >
                      <MapPin size={15} /> Map
                    </button>
                    <button
                      onClick={(e) => handleAddToCart(result, e)}
                      disabled={!isInStock}
                      className="col-span-1 flex flex-col items-center justify-center gap-0.5 bg-[#1B5E20] text-white text-xs font-medium py-2 rounded-lg disabled:opacity-40"
                    >
                      <ShoppingCart size={15} /> Cart
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="h-4" />
    </div>
  );
}
