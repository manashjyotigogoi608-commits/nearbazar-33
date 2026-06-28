import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const categories = [
  { emoji: '💊', name: 'Medical' },
  { emoji: '🛒', name: 'Grocery' },
  { emoji: '🔧', name: 'Hardware' },
  { emoji: '📱', name: 'Mobile' },
  { emoji: '⚡', name: 'Electro' },
  { emoji: '👕', name: 'Clothing' },
  { emoji: '📚', name: 'Books' },
  { emoji: '✏️', name: 'Station' },
  { emoji: '🌾', name: 'Farming' },
  { emoji: '🪑', name: 'Furniture' },
];

const products = [
  { id: 1, name: 'Paracetamol 500mg', price: '₹25 – ₹32', shops: 3, shop: 'Sharma Med.', distance: '500m', emoji: '💊', slug: 'paracetamol-500mg' },
  { id: 2, name: 'Fortune Oil 1L', price: '₹165 – ₹172', shops: 5, shop: 'Assam Bazaar', distance: '1.2km', emoji: '🛒', slug: 'fortune-oil-1l' },
  { id: 3, name: 'Cement 50kg', price: '₹380 – ₹395', shops: 4, shop: 'Gohpur Hardware', distance: '800m', emoji: '🔧', slug: 'cement-50kg' },
  { id: 4, name: 'Tomato 1kg', price: '₹30 – ₹40', shops: 6, shop: 'Fresh Mart', distance: '600m', emoji: '🛒', slug: 'tomato-1kg' },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="pb-4">
      <div className="relative rounded-xl overflow-hidden h-[130px] mb-4 bg-gradient-to-r from-[#1B5E20] to-[#2E7D32]">
        <div className="absolute inset-0 flex items-center px-6">
          <div>
            <h2 className="font-display font-bold text-white text-xl">Compare prices across</h2>
            <h2 className="font-display font-bold text-white text-xl">all local shops</h2>
            <p className="text-green-200 text-xs mt-1">⚡ Live Stock Updates from Gohpur Market</p>
          </div>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[#E8730A]/20 rounded-r-xl" />
      </div>

      <div className="mb-4">
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
          {categories.map((cat, i) => (
            <div key={i} className="flex-shrink-0 w-[70px]" onClick={() => navigate(`/search?q=${cat.name}`)}>
              <div className="bg-white rounded-xl p-3 shadow-sm flex flex-col items-center cursor-pointer hover:shadow-md transition-shadow">
                <span className="text-2xl">{cat.emoji}</span>
                <span className="text-[10px] font-medium text-gray-700 mt-1 text-center">{cat.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-green-50 rounded-full px-4 py-2 flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-green-500 rounded-full inline-block" />
          <span className="text-sm font-medium text-[#1B5E20]">23 shops are open near you right now</span>
        </div>
        <ChevronRight size={18} className="text-[#E8730A]" />
      </div>

      <h3 className="font-display font-bold text-lg text-gray-900 mb-3">Products near you 📍</h3>
      <div className="grid grid-cols-2 gap-3">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/product/${product.slug}`)}
          >
            <div className="h-[120px] bg-gray-100 flex items-center justify-center relative">
              <span className="text-4xl">{product.emoji}</span>
              <span className="absolute top-2 left-2 bg-green-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                🟢 IN STOCK
              </span>
            </div>
            <div className="p-3">
              <h4 className="font-bold text-sm text-gray-900 truncate">{product.name}</h4>
              <p className="font-bold text-[#E8730A] text-sm">{product.price}</p>
              <p className="text-xs text-gray-500">{product.shops} shops nearby</p>
              <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-medium">🏪 {product.shop}</span>
                <span className="text-xs text-[#1B5E20]">📍 {product.distance}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
