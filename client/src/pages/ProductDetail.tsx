import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Phone, MessageCircle, MapPin, Star, Clock, CheckCircle, ChevronLeft, Heart, ShoppingCart, Package } from 'lucide-react';
import { useLocationStore } from '../store/locationStore';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const CATEGORY_EMOJI: Record<string, string> = {
  'pain-relief': '💊', 'antibiotics': '💊', 'antacids': '💊', 'antihistamines': '💊',
  'vitamins': '🧴', 'grains': '🌾', 'oils': '🛢️', 'pulses': '🫘',
  'spices': '🌶️', 'snacks': '🍜', 'tools': '🔧', 'electronics': '📱',
  'lighting': '💡', 'fertilizers': '🌿', 'agro-inputs': '🌾', 'mobile-accessories': '📱',
  'dairy': '🥛',
};

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { coords } = useLocationStore();
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    const params = new URLSearchParams();
    if (coords) {
      params.set('lat', coords.lat.toString());
      params.set('lng', coords.lng.toString());
    }
    fetch(`/api/products/${slug}?${params}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        setProduct(data);
        if (data?.shops?.length > 0) setSelectedShopId(data.shops[0].shop_id);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug, coords]);

  const handleAddToCart = (shop: any) => {
    if (!isAuthenticated) { navigate('/auth'); return; }
    if (!product) return;
    const emoji = CATEGORY_EMOJI[product.category_slug] || '🛍️';
    addItem({
      id: shop.inventory_id,
      product_id: product.id,
      product_name: product.name,
      shop_id: shop.shop_id,
      shop_name: shop.shop_name,
      price: parseFloat(shop.price),
      quantity: 1,
      stock_status: shop.stock_status,
      emoji,
    });
    toast.success(`Added from ${shop.shop_name}!`);
  };

  const formatDistance = (km: number | null) => {
    if (km == null) return null;
    if (km < 1) return `${Math.round(km * 1000)}m`;
    return `${Number(km).toFixed(1)}km`;
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-3 mt-2">
        <div className="h-56 bg-gray-200 rounded-xl" />
        <div className="h-24 bg-gray-200 rounded-xl" />
        <div className="h-32 bg-gray-200 rounded-xl" />
        <div className="h-20 bg-gray-200 rounded-xl" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Package size={48} className="text-gray-300 mb-3" />
        <h2 className="text-lg font-bold text-gray-800">Product not found</h2>
        <p className="text-sm text-gray-500 mt-1">This product may no longer be available.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-[#E8730A] font-medium text-sm">← Go back</button>
      </div>
    );
  }

  const emoji = CATEGORY_EMOJI[product.category_slug] || '🛍️';
  const shops: any[] = product.shops || [];
  const cheapestShop = shops[0];
  const inStockCount = shops.filter((s: any) => s.stock_status !== 'out_of_stock').length;

  return (
    <div className="pb-6">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100 -mx-4 px-4 mb-3">
        <div className="flex items-center justify-between h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-700">
            <ChevronLeft size={22} />
          </button>
          <h1 className="text-sm font-bold text-gray-900 truncate mx-2">{product.name}</h1>
          <button
            onClick={() => {
              if (!isAuthenticated) { navigate('/auth'); return; }
              setIsFavorited(!isFavorited);
              toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites!');
            }}
            className="p-2 -mr-2"
          >
            <Heart
              size={22}
              className={isFavorited ? 'text-red-500 fill-red-500' : 'text-gray-400'}
            />
          </button>
        </div>
      </div>

      {/* Product hero */}
      <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl h-52 flex items-center justify-center mb-3 border border-orange-100">
        <span className="text-8xl">{emoji}</span>
      </div>

      {/* Product info */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900 leading-snug">{product.name}</h1>
            {product.brand && <p className="text-sm text-gray-500 mt-0.5">by {product.brand}</p>}
            {product.category_name && (
              <span className="inline-block mt-1.5 bg-orange-50 text-[#E8730A] text-xs px-2 py-0.5 rounded-full font-medium">
                {product.category_name}
              </span>
            )}
            {product.description && (
              <p className="text-sm text-gray-600 mt-2">{product.description}</p>
            )}
          </div>
          {cheapestShop && (
            <div className="text-right shrink-0">
              <div className="text-xs text-gray-400">from</div>
              <div className="text-2xl font-bold text-[#E8730A]">₹{cheapestShop.price}</div>
              <div className="text-xs text-green-600 font-medium">{inStockCount} shop{inStockCount !== 1 ? 's' : ''} nearby</div>
            </div>
          )}
        </div>
      </div>

      {/* Quick action with best shop */}
      {cheapestShop && (
        <div className="bg-[#1B5E20] rounded-xl p-4 mb-3 text-white">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle size={16} className="text-green-300" />
            <span className="text-sm font-bold">Best Price — {cheapestShop.shop_name}</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-green-100 mb-3">
            <span>₹{cheapestShop.price} · {cheapestShop.stock_status === 'in_stock' ? 'In Stock' : 'Limited'}</span>
            {formatDistance(cheapestShop.distance_km) && <span>📍 {formatDistance(cheapestShop.distance_km)}</span>}
            <span>{cheapestShop.is_open_now ? '🟢 Open' : '🔴 Closed'}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => window.open(`tel:${cheapestShop.shop_phone}`)}
              className="flex items-center justify-center gap-1 bg-white/20 text-white text-sm font-medium py-2 rounded-lg"
            >
              <Phone size={15} /> Call
            </button>
            <button
              onClick={() => {
                const msg = encodeURIComponent(`Namaste! I found ${product.name} on NearShop. Is it available?`);
                window.open(`https://wa.me/${(cheapestShop.shop_whatsapp || cheapestShop.shop_phone)?.replace(/\D/g, '')}?text=${msg}`);
              }}
              className="flex items-center justify-center gap-1 bg-white/20 text-white text-sm font-medium py-2 rounded-lg"
            >
              <MessageCircle size={15} /> Chat
            </button>
            <button
              onClick={() => handleAddToCart(cheapestShop)}
              className="flex items-center justify-center gap-1 bg-[#E8730A] text-white text-sm font-bold py-2 rounded-lg"
            >
              <ShoppingCart size={15} /> Add
            </button>
          </div>
        </div>
      )}

      {/* All shops */}
      {shops.length > 0 && (
        <div className="mb-3">
          <h2 className="text-sm font-bold text-gray-700 mb-2">
            Available at {shops.length} shop{shops.length !== 1 ? 's' : ''} in Gohpur
          </h2>
          <div className="space-y-2">
            {shops.map((shop: any, idx: number) => {
              const isCheapest = idx === 0;
              const isOpen = shop.is_open_now;
              const inStock = shop.stock_status !== 'out_of_stock';
              const dist = formatDistance(shop.distance_km);

              return (
                <div
                  key={shop.shop_id}
                  className={`bg-white rounded-xl shadow-sm border overflow-hidden ${
                    isCheapest ? 'border-[#E8730A]' : 'border-gray-100'
                  }`}
                >
                  {isCheapest && (
                    <div className="bg-[#E8730A] px-3 py-0.5">
                      <span className="text-white text-xs font-bold">💰 LOWEST PRICE</span>
                    </div>
                  )}
                  <div className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-gray-900 text-sm">{shop.shop_name}</span>
                          {shop.verification_tier === 'trusted' && <CheckCircle size={14} className="text-[#1B5E20]" />}
                          {shop.verification_tier === 'verified' && <CheckCircle size={14} className="text-blue-500" />}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500 mt-0.5">
                          {shop.shop_rating > 0 && (
                            <span className="flex items-center gap-0.5">
                              <Star size={10} className="fill-yellow-400 text-yellow-400" />
                              {Number(shop.shop_rating).toFixed(1)}
                              {shop.shop_review_count > 0 && ` (${shop.shop_review_count})`}
                            </span>
                          )}
                          {dist && <span>· <MapPin size={10} className="inline" /> {dist}</span>}
                          <span className={`· font-medium ${isOpen ? 'text-green-600' : 'text-red-500'}`}>
                            <Clock size={10} className="inline" /> {isOpen ? 'Open' : 'Closed'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5 truncate">{shop.shop_address}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-bold text-[#E8730A]">₹{shop.price}</div>
                        <span className={`text-xs font-medium ${inStock ? 'text-green-600' : 'text-red-500'}`}>
                          {inStock ? '✅ In Stock' : '❌ Out'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 mt-2.5 pt-2.5 border-t border-gray-100">
                      <button
                        onClick={() => window.open(`tel:${shop.shop_phone}`)}
                        className="flex items-center justify-center gap-0.5 py-1.5 text-[#E8730A] bg-orange-50 rounded-lg text-xs font-medium"
                      >
                        <Phone size={13} /> Call
                      </button>
                      <button
                        onClick={() => {
                          const msg = encodeURIComponent(`Namaste! I found ${product.name} on NearShop. Is it available?`);
                          window.open(`https://wa.me/${(shop.shop_whatsapp || shop.shop_phone)?.replace(/\D/g, '')}?text=${msg}`);
                        }}
                        className="flex items-center justify-center gap-0.5 py-1.5 text-[#25D366] bg-green-50 rounded-lg text-xs font-medium"
                      >
                        <MessageCircle size={13} /> Chat
                      </button>
                      <button
                        onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`)}
                        className="flex items-center justify-center gap-0.5 py-1.5 text-[#1565C0] bg-blue-50 rounded-lg text-xs font-medium"
                      >
                        <MapPin size={13} /> Map
                      </button>
                      <button
                        onClick={() => handleAddToCart(shop)}
                        disabled={!inStock}
                        className="flex items-center justify-center gap-0.5 py-1.5 bg-[#1B5E20] text-white rounded-lg text-xs font-bold disabled:opacity-40"
                      >
                        <ShoppingCart size={13} /> Add
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty shops state */}
      {shops.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
          <p className="text-sm text-amber-800 font-medium">No shops in Gohpur currently stock this product.</p>
          <p className="text-xs text-amber-600 mt-1">Check back later or contact shops directly.</p>
        </div>
      )}
    </div>
  );
}
