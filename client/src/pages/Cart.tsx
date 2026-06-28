import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, LogIn } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';

export default function Cart() {
  const navigate = useNavigate();
  const { items, totalPrice, removeItem, updateQuantity } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] text-center px-4">
        <ShoppingBag size={64} className="text-gray-200 mb-4" />
        <h2 className="text-lg font-bold text-gray-800">Sign in to view your cart</h2>
        <p className="text-sm text-gray-500 mt-1">Save items and compare prices across shops</p>
        <button
          onClick={() => navigate('/auth')}
          className="mt-5 flex items-center gap-2 px-6 py-3 bg-[#E8730A] text-white rounded-xl font-bold text-sm"
        >
          <LogIn size={18} /> Sign In
        </button>
        <button onClick={() => navigate('/')} className="mt-3 text-sm text-gray-400 underline">
          Browse products first
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] text-center px-4">
        <ShoppingBag size={64} className="text-gray-200 mb-4" />
        <h2 className="text-lg font-bold text-gray-800">Your cart is empty</h2>
        <p className="text-sm text-gray-500 mt-1">Add items from the search or home screen</p>
        <button
          onClick={() => navigate('/')}
          className="mt-5 px-6 py-3 bg-[#E8730A] text-white rounded-xl font-bold text-sm"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-4">
        My Cart <span className="text-base font-normal text-gray-400">({items.length} items)</span>
      </h1>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 text-2xl">
                {item.emoji || '🛍️'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 text-sm truncate">{item.product_name}</h3>
                <p className="text-xs text-gray-500">{item.shop_name}</p>
                <p className="font-bold text-[#E8730A] text-sm">₹{item.price}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold"
                >
                  −
                </button>
                <span className="w-6 text-center font-medium text-sm">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold"
                >
                  +
                </button>
                <button
                  onClick={() => removeItem(item.id)}
                  className="ml-1 text-red-400 hover:text-red-600"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-white rounded-xl shadow-sm p-4 mt-4">
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
            <span>₹{totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-400">
            <span>Pickup from shops directly</span>
            <span className="text-green-600 font-medium">Free</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
          <span className="font-bold text-gray-900">Total</span>
          <span className="text-2xl font-bold text-[#E8730A]">₹{totalPrice.toFixed(2)}</span>
        </div>
        <button className="w-full mt-3 py-3 bg-[#1B5E20] text-white rounded-xl font-bold text-sm">
          Proceed to Checkout
        </button>
        <p className="text-center text-xs text-gray-400 mt-2">
          Items are reserved at the shop — pick up at your convenience
        </p>
      </div>
    </div>
  );
}
